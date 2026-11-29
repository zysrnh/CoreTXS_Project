import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CASE_PRESETS } from '../data/casePresets';
import {
  ActivityLog,
  BillingCode,
  BupotCategory,
  CaseStudyPreset,
  InvoiceCode,
  LedgerEntry,
  PtkpStatus,
  SandboxState,
  SptKind,
  SptModel,
  SptReturn,
  StudentRecord,
  TaxInvoice,
  TaxpayerProfile,
  TaxpayerRoleMode,
  WithholdingSlip,
} from '../types/coretax';
import {
  generateBillingCode15,
  generateBpeNumber,
  generateBupotNumber,
  generateFakturNumber17,
  generateId,
  generateNtpn16,
  nowTimeLabel,
  todayIso,
} from '../utils/generators';
import {
  calculatePph21AnnualUuHpp,
  calculatePph21Ter,
  calculatePpn,
  formatRupiah,
} from '../utils/taxCalculator';

interface CustomCaseInput {
  judul: string;
  namaOp: string;
  npwpOp16: string;
  ptkpStatus: PtkpStatus;
  namaBadan: string;
  npwpBadan16: string;
  isPkp: boolean;
  initialDeposit: number;
  initialMode: TaxpayerRoleMode;
}

interface CoretaxContextValue {
  student: StudentRecord | null;
  sandbox: SandboxState | null;
  cases: CaseStudyPreset[];
  refreshCases: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  registerFellowPassword: (
    email: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<{ ok: boolean; message?: string }>;
  loginStudent: (student: StudentRecord) => void;
  logoutStudent: () => void;
  startPresetCase: (preset: CaseStudyPreset) => void;
  startCustomCase: (input: CustomCaseInput) => void;
  exitToLobby: () => void;
  resetCurrentCase: () => void;
  switchRole: (role: TaxpayerRoleMode) => void;
  updatePassphrase: (newPassphrase: string) => void;
  createOutputInvoice: (payload: {
    lawanNama: string;
    lawanNpwp: string;
    kodeTransaksi: InvoiceCode;
    uraianBarang: string;
    hargaJual: number;
    masaPajak: string;
  }) => string;
  approveOutputInvoice: (invoiceId: string) => void;
  simulateVendorPrepopulatedInvoice: (payload?: {
    vendorNama: string;
    hargaJual: number;
    uraian: string;
  }) => void;
  toggleInputInvoiceCreditable: (invoiceId: string) => void;
  createBupot: (payload: {
    category: BupotCategory;
    penerimaNama: string;
    penerimaNpwp: string;
    penghasilanBruto: number;
    ptkpStatus?: PtkpStatus;
    uraian: string;
    masaPajak: string;
    customRatePersen?: number;
  }) => void;
  createSptDraft: (
    jenis: SptKind,
    masaPajak: string,
    annualNetoOverride?: number,
    modelSpt?: SptModel
  ) => SptReturn;
  updateSptConcept: (sptId: string, patch: Partial<SptReturn>) => void;
  postSptPrepopulated: (sptId: string) => void;
  submitSptReturn: (
    sptId: string,
    payMethod: 'BILLING' | 'DEPOSIT'
  ) => { ok: boolean; message: string; spt?: SptReturn };
  createManualBilling: (payload: {
    kap: string;
    kjs: string;
    uraianKap: string;
    masaPajak: string;
    nominal: number;
    isDepositTopUp?: boolean;
  }) => BillingCode;
  simulatePayBilling: (billingId: string) => void;
  missionProgress: {
    depositDone: boolean;
    ppnFlowDone: boolean;
    pph21FlowDone: boolean;
    completedCount: number;
  };
}

const CoretaxContext = createContext<CoretaxContextValue | null>(null);

const STUDENT_STORAGE_KEY = 'coretxs_active_student_v1';

function sandboxStorageKey(nim: string): string {
  return `coretxs_sandbox_${nim}_v1`;
}

function computeMissionProgress(sandbox: SandboxState | null) {
  if (!sandbox) {
    return { depositDone: false, ppnFlowDone: false, pph21FlowDone: false, completedCount: 0 };
  }
  const depositDone =
    sandbox.depositBalance > 0 ||
    sandbox.ledger.some((l) => l.kategori === 'DEPOSIT' && l.kredit > 0);
  const ppnFlowDone = sandbox.spts.some((s) => s.jenis === 'PPN_MASA' && s.status === 'DILAPORKAN');
  const pph21FlowDone = sandbox.spts.some(
    (s) => (s.jenis === 'PPH21_MASA' || s.jenis === 'PPH_TAHUNAN_OP') && s.status === 'DILAPORKAN'
  );
  const completedCount = [depositDone, ppnFlowDone, pph21FlowDone].filter(Boolean).length;
  return { depositDone, ppnFlowDone, pph21FlowDone, completedCount };
}

function buildInitialSandbox(
  caseId: string,
  caseTitle: string,
  profile: TaxpayerProfile,
  initialMode: TaxpayerRoleMode,
  initialDeposit: number,
  seedInvoices: Omit<TaxInvoice, 'id'>[],
  seedBupots: Omit<WithholdingSlip, 'id'>[]
): SandboxState {
  const today = todayIso();
  const ledger: LedgerEntry[] = [];
  const activities: ActivityLog[] = [
    {
      id: generateId('ACT'),
      waktu: nowTimeLabel(),
      judul: 'Sesi dimulai',
      detail: `${caseTitle} (${initialMode === 'BADAN' ? profile.namaBadan : profile.namaOp})`,
      tipe: 'info',
    },
  ];

  if (initialDeposit > 0) {
    const initNtpn = generateNtpn16();
    ledger.push({
      id: generateId('LDG'),
      tanggal: today,
      referensi: initNtpn,
      kapKjs: '411618-100',
      masaPajak: '11-2026',
      deskripsi: 'Saldo awal deposit pajak',
      debit: 0,
      kredit: initialDeposit,
      kategori: 'DEPOSIT',
    });
  }

  return {
    caseId,
    caseTitle,
    activeRole: initialMode,
    profile,
    invoices: seedInvoices.map((inv) => ({ ...inv, id: generateId('INV') })),
    bupots: seedBupots.map((bp) => ({ ...bp, id: generateId('BPT') })),
    spts: [],
    billings: [],
    ledger,
    activities,
    depositBalance: initialDeposit,
  };
}

export const CoretaxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cases, setCases] = useState<CaseStudyPreset[]>(CASE_PRESETS);

  const [student, setStudent] = useState<StudentRecord | null>(() => {
    try {
      const saved = localStorage.getItem(STUDENT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as StudentRecord) : null;
    } catch {
      return null;
    }
  });

  const [sandbox, setSandbox] = useState<SandboxState | null>(() => {
    try {
      const savedStudent = localStorage.getItem(STUDENT_STORAGE_KEY);
      if (!savedStudent) return null;
      const parsedStudent = JSON.parse(savedStudent) as StudentRecord;
      const savedSandbox = localStorage.getItem(sandboxStorageKey(parsedStudent.nim));
      return savedSandbox ? (JSON.parse(savedSandbox) as SandboxState) : null;
    } catch {
      return null;
    }
  });

  const syncTimerRef = useRef<number | null>(null);
  const skipNextSyncRef = useRef(false);

  const refreshCases = async () => {
    try {
      const kelas = student?.kelas ?? '';
      const query = kelas ? `?kelas=${encodeURIComponent(kelas)}` : '';
      const res = await fetch(`/api/cases${query}`, { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.cases)) {
        setCases(data.cases as CaseStudyPreset[]);
      }
    } catch {
      // Keep current cases on offline error
    }
  };

  // Load presets from MySQL API
  useEffect(() => {
    void refreshCases();
  }, []);

  // Complete Google OAuth session login if redirected back from /auth/google/callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('google_login') !== '1') return;

    fetch('/auth/session', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.student) {
          setStudent(data.student as StudentRecord);
          if (data.sandbox) {
            skipNextSyncRef.current = true;
            setSandbox(data.sandbox as SandboxState);
          } else {
            setSandbox(null);
          }
        }
      })
      .finally(() => {
        window.history.replaceState({}, '', '/');
      });
  }, []);

  // Rehydrate sandbox from MySQL when page reloads with existing student
  useEffect(() => {
    if (!student) return;
    let active = true;
    fetch(`/api/sandbox/${encodeURIComponent(student.nim)}`, {
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.sandbox) {
          skipNextSyncRef.current = true;
          setSandbox(data.sandbox as SandboxState);
        }
      })
      .catch(() => {
        // Keep local cache
      });
    return () => {
      active = false;
    };
    // Only on student change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student?.nim]);

  useEffect(() => {
    if (student) {
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(student));
    } else {
      localStorage.removeItem(STUDENT_STORAGE_KEY);
    }
  }, [student]);

  // Persist locally & debounced sync to MySQL
  useEffect(() => {
    if (!student) return;

    if (sandbox) {
      localStorage.setItem(sandboxStorageKey(student.nim), JSON.stringify(sandbox));

      if (skipNextSyncRef.current) {
        skipNextSyncRef.current = false;
        return;
      }

      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
      }

      const progress = computeMissionProgress(sandbox);
      syncTimerRef.current = window.setTimeout(() => {
        fetch(`/api/sandbox/${encodeURIComponent(student.nim)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            state: sandbox,
            missionCompleted: progress.completedCount,
          }),
        }).catch(() => {
          // Local cache already saved
        });
      }, 350);
    } else {
      localStorage.removeItem(sandboxStorageKey(student.nim));
    }

    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [student, sandbox]);

  const loginWithEmail = async (
    emailInput: string,
    password: string
  ): Promise<{ ok: boolean; message?: string }> => {
    const email = emailInput.trim().toLowerCase();
    if (!email || !password) {
      return { ok: false, message: 'Masukkan email kampus dan password.' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.student) {
        setStudent(data.student as StudentRecord);
        if (data.sandbox) {
          skipNextSyncRef.current = true;
          setSandbox(data.sandbox as SandboxState);
        } else {
          setSandbox(null);
        }
        return { ok: true };
      }

      return {
        ok: false,
        message: data?.message ?? 'Email atau password tidak valid.',
      };
    } catch {
      return { ok: false, message: 'Gagal terhubung ke server.' };
    }
  };

  const registerFellowPassword = async (
    emailInput: string,
    password: string,
    passwordConfirmation: string
  ): Promise<{ ok: boolean; message?: string }> => {
    const email = emailInput.trim().toLowerCase();
    if (!email || !password) {
      return { ok: false, message: 'Masukkan email kampus dan password baru.' };
    }

    try {
      const res = await fetch('/api/auth/register-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.student) {
        setStudent(data.student as StudentRecord);
        if (data.sandbox) {
          skipNextSyncRef.current = true;
          setSandbox(data.sandbox as SandboxState);
        } else {
          setSandbox(null);
        }
        return { ok: true };
      }

      const firstError = data?.errors ? Object.values(data.errors).flat()[0] : null;
      return {
        ok: false,
        message: (firstError as string | undefined) ?? data?.message ?? 'Gagal membuat password.',
      };
    } catch {
      return { ok: false, message: 'Gagal terhubung ke server.' };
    }
  };

  const loginStudent = (rec: StudentRecord) => {
    setStudent(rec);
    setSandbox(null);
  };

  const logoutStudent = () => {
    setStudent(null);
    setSandbox(null);
  };

  const startPresetCase = (preset: CaseStudyPreset) => {
    const next = buildInitialSandbox(
      preset.id,
      preset.judul,
      { ...preset.profile },
      preset.initialMode,
      preset.initialDeposit,
      preset.seedInvoices,
      preset.seedBupots
    );
    setSandbox(next);
  };

  const startCustomCase = (input: CustomCaseInput) => {
    const cleanBadanNpwp = input.npwpBadan16.replace(/\D/g, '').padEnd(16, '0').slice(0, 16);
    const cleanOpNpwp = input.npwpOp16.replace(/\D/g, '').padEnd(16, '0').slice(0, 16);
    const profile: TaxpayerProfile = {
      namaOp: input.namaOp.trim() || 'Wajib Pajak Orang Pribadi',
      npwpOp16: cleanOpNpwp,
      ptkpStatus: input.ptkpStatus,
      pekerjaanOp: 'Wajib Pajak Studi Kasus Custom',
      namaBadan: input.namaBadan.trim() || 'PT Studi Kasus Custom',
      npwpBadan16: cleanBadanNpwp,
      nitku22: `${cleanBadanNpwp}000001`,
      klu: '62019 — Aktivitas Jasa & Perdagangan Umum',
      isPkp: input.isPkp,
      alamat: 'Alamat Domisili Studi Kasus (Indonesia)',
      passphrase: 'PajakAman!2026',
    };
    const next = buildInitialSandbox(
      `custom-${Date.now().toString(36)}`,
      input.judul.trim() || `Studi Kasus Custom — ${profile.namaBadan}`,
      profile,
      input.initialMode,
      Math.max(0, Math.round(input.initialDeposit)),
      [],
      []
    );
    setSandbox(next);
  };

  const exitToLobby = () => {
    if (student) {
      fetch(`/api/sandbox/${encodeURIComponent(student.nim)}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      }).catch(() => {});
    }
    setSandbox(null);
  };

  const resetCurrentCase = () => {
    if (!sandbox) return;
    const preset = cases.find((p) => p.id === sandbox.caseId);
    if (preset) {
      startPresetCase(preset);
    } else {
      setSandbox(
        buildInitialSandbox(
          sandbox.caseId,
          sandbox.caseTitle,
          sandbox.profile,
          sandbox.activeRole,
          0,
          [],
          []
        )
      );
    }
  };

  const pushActivity = (
    prev: SandboxState,
    judul: string,
    detail: string,
    tipe: ActivityLog['tipe'] = 'info'
  ): ActivityLog[] => {
    return [{ id: generateId('ACT'), waktu: nowTimeLabel(), judul, detail, tipe }, ...prev.activities].slice(
      0,
      25
    );
  };

  const switchRole = (role: TaxpayerRoleMode) => {
    setSandbox((prev) => {
      if (!prev || prev.activeRole === role) return prev;
      return {
        ...prev,
        activeRole: role,
        activities: pushActivity(
          prev,
          role === 'BADAN' ? 'Aktif sebagai WP Badan' : 'Aktif sebagai WP Pribadi',
          role === 'BADAN'
            ? `${prev.profile.namaBadan} (${prev.profile.npwpBadan16})`
            : `${prev.profile.namaOp} (${prev.profile.npwpOp16})`,
          'info'
        ),
      };
    });
  };

  const updatePassphrase = (newPassphrase: string) => {
    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: { ...prev.profile, passphrase: newPassphrase },
        activities: pushActivity(
          prev,
          'Passphrase diperbarui',
          'Passphrase kode otorisasi berhasil disimpan.',
          'success'
        ),
      };
    });
  };

  const createOutputInvoice = (payload: {
    lawanNama: string;
    lawanNpwp: string;
    kodeTransaksi: InvoiceCode;
    uraianBarang: string;
    hargaJual: number;
    masaPajak: string;
  }): string => {
    const newId = generateId('INV');
    const calc = calculatePpn(payload.hargaJual, payload.kodeTransaksi);
    const draft: TaxInvoice = {
      id: newId,
      direction: 'KELUARAN',
      kodeTransaksi: payload.kodeTransaksi,
      nomorFaktur: 'Draft',
      tanggal: todayIso(),
      masaPajak: payload.masaPajak,
      lawanNama: payload.lawanNama,
      lawanNpwp: payload.lawanNpwp,
      uraianBarang: payload.uraianBarang,
      hargaJual: calc.hargaJual,
      dppNilaiLain: calc.dppNilaiLain,
      tarifPpn: calc.tarifPpn,
      ppnNominal: calc.ppnNominal,
      status: 'DRAFT',
      dikreditkan: false,
      prepopulated: false,
    };
    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        invoices: [draft, ...prev.invoices],
        activities: pushActivity(
          prev,
          'Draft faktur dibuat',
          `Kode ${payload.kodeTransaksi} untuk ${payload.lawanNama} (${formatRupiah(calc.ppnNominal)}).`,
          'info'
        ),
      };
    });
    return newId;
  };

  const approveOutputInvoice = (invoiceId: string) => {
    setSandbox((prev) => {
      if (!prev) return prev;
      let approvedNum = '';
      const updated = prev.invoices.map((inv) => {
        if (inv.id === invoiceId && inv.status === 'DRAFT') {
          approvedNum = generateFakturNumber17(inv.kodeTransaksi);
          return { ...inv, status: 'APPROVED' as const, nomorFaktur: approvedNum };
        }
        return inv;
      });
      if (!approvedNum) return prev;
      return {
        ...prev,
        invoices: updated,
        activities: pushActivity(
          prev,
          'Faktur disetujui',
          `Nomor faktur ${approvedNum} terbit.`,
          'success'
        ),
      };
    });
  };

  const simulateVendorPrepopulatedInvoice = (payload?: {
    vendorNama: string;
    hargaJual: number;
    uraian: string;
  }) => {
    const vendorNama = payload?.vendorNama?.trim() || 'PT Mitra Logistik Nasional';
    const hargaJual = payload?.hargaJual ?? 25_000_000;
    const uraian = payload?.uraian?.trim() || 'Jasa Pengiriman & Pemeliharaan Infrastruktur IT';
    const calc = calculatePpn(hargaJual, '04');
    const nomorFaktur = generateFakturNumber17('04');
    const incoming: TaxInvoice = {
      id: generateId('INV'),
      direction: 'MASUKAN',
      kodeTransaksi: '04',
      nomorFaktur,
      tanggal: todayIso(),
      masaPajak: '11-2026',
      lawanNama: vendorNama,
      lawanNpwp: '0876543210987000',
      uraianBarang: uraian,
      hargaJual: calc.hargaJual,
      dppNilaiLain: calc.dppNilaiLain,
      tarifPpn: calc.tarifPpn,
      ppnNominal: calc.ppnNominal,
      status: 'APPROVED',
      dikreditkan: true,
      prepopulated: true,
    };
    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        invoices: [incoming, ...prev.invoices],
        activities: pushActivity(
          prev,
          'Faktur masukan diterima',
          `${vendorNama} (${nomorFaktur}) sebesar ${formatRupiah(calc.ppnNominal)}.`,
          'success'
        ),
      };
    });
  };

  const toggleInputInvoiceCreditable = (invoiceId: string) => {
    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId ? { ...inv, dikreditkan: !inv.dikreditkan } : inv
        ),
      };
    });
  };

  const createBupot = (payload: {
    category: BupotCategory;
    penerimaNama: string;
    penerimaNpwp: string;
    penghasilanBruto: number;
    ptkpStatus?: PtkpStatus;
    uraian: string;
    masaPajak: string;
    customRatePersen?: number;
  }) => {
    let tarifPersen = payload.customRatePersen ?? 2;
    let pphTerutang = Math.round(payload.penghasilanBruto * (tarifPersen / 100));
    let terKategori: 'A' | 'B' | 'C' | undefined;
    let prefix = 'BPU';

    if (payload.category === 'PPH21_TER') {
      prefix = 'BP21';
      const ter = calculatePph21Ter(payload.penghasilanBruto, payload.ptkpStatus ?? 'TK/0');
      terKategori = ter.kategori;
      tarifPersen = ter.tarifPersen;
      pphTerutang = ter.pphTerutang;
    } else if (payload.category === 'PPH21_TAHUNAN') {
      prefix = 'BP21A';
      const annual = calculatePph21AnnualUuHpp(payload.penghasilanBruto, payload.ptkpStatus ?? 'TK/0');
      pphTerutang = annual.pphSetahun;
      tarifPersen =
        payload.penghasilanBruto > 0
          ? Number(((annual.pphSetahun / payload.penghasilanBruto) * 100).toFixed(2))
          : 0;
    } else if (payload.category === 'PPH4_AYAT2') {
      tarifPersen = payload.customRatePersen ?? 10;
      pphTerutang = Math.round(payload.penghasilanBruto * (tarifPersen / 100));
    }

    const newSlip: WithholdingSlip = {
      id: generateId('BPT'),
      nomorBupot: generateBupotNumber(prefix),
      category: payload.category,
      tanggal: todayIso(),
      masaPajak: payload.masaPajak,
      penerimaNama: payload.penerimaNama,
      penerimaNpwp: payload.penerimaNpwp,
      ptkpStatus: payload.ptkpStatus,
      terKategori,
      tarifPersen,
      penghasilanBruto: Math.round(payload.penghasilanBruto),
      pphTerutang,
      uraian: payload.uraian,
      status: 'TERBIT',
    };

    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        bupots: [newSlip, ...prev.bupots],
        activities: pushActivity(
          prev,
          `Bukti potong ${newSlip.nomorBupot}`,
          `${payload.penerimaNama} (${formatRupiah(pphTerutang)}).`,
          'success'
        ),
      };
    });
  };

  const computeSptFigures = (
    current: SandboxState,
    spt: SptReturn
  ): Partial<SptReturn> => {
    if (spt.jenis === 'PPN_MASA') {
      const pk = current.invoices
        .filter(
          (i) => i.direction === 'KELUARAN' && i.status === 'APPROVED' && i.masaPajak === spt.masaPajak
        )
        .reduce((sum, i) => sum + i.ppnNominal, 0);
      const pm = current.invoices
        .filter((i) => i.direction === 'MASUKAN' && i.dikreditkan && i.masaPajak === spt.masaPajak)
        .reduce((sum, i) => sum + i.ppnNominal, 0);
      return { pajakKeluaran: pk, pajakMasukan: pm, pajakTerutang: pk, kurangBayar: pk - pm };
    }
    if (spt.jenis === 'PPH21_MASA') {
      const totalPph21 = current.bupots
        .filter(
          (b) =>
            (b.category === 'PPH21_TER' || b.category === 'PPH21_TAHUNAN') &&
            b.status === 'TERBIT' &&
            b.masaPajak === spt.masaPajak
        )
        .reduce((sum, b) => sum + b.pphTerutang, 0);
      return { pajakTerutang: totalPph21, kurangBayar: totalPph21 };
    }
    const neto = spt.penghasilanNeto ?? 0;
    const annual = calculatePph21AnnualUuHpp(neto, current.profile.ptkpStatus);
    const kredit = current.bupots
      .filter((b) => b.status === 'TERBIT')
      .reduce((sum, b) => sum + b.pphTerutang, 0);
    return {
      penghasilanNeto: annual.penghasilanNeto,
      ptkpNominal: annual.ptkpNominal,
      pkpNominal: annual.pkpNominal,
      kreditPajak: kredit,
      pajakTerutang: annual.pphSetahun,
      kurangBayar: annual.pphSetahun - kredit,
    };
  };

  const createSptDraft = (
    jenis: SptKind,
    masaPajak: string,
    annualNetoOverride?: number,
    modelSpt: SptModel = 'NORMAL'
  ): SptReturn => {
    const draft: SptReturn = {
      id: generateId('SPT'),
      jenis,
      masaPajak: jenis === 'PPH_TAHUNAN_OP' ? 'Tahunan-2026' : masaPajak,
      tahunPajak: 2026,
      status: 'KONSEP',
      pajakTerutang: 0,
      kurangBayar: 0,
      modelSpt,
      posted: false,
      penghasilanNeto: jenis === 'PPH_TAHUNAN_OP' ? annualNetoOverride ?? 0 : undefined,
      hartaList: [],
      utangList: [],
      keluargaList: [],
    };

    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        spts: [draft, ...prev.spts],
        activities: pushActivity(
          prev,
          'Konsep SPT dibuat',
          `${modelSpt === 'NORMAL' ? 'Normal' : 'Pembetulan'}, masa ${draft.masaPajak}. Buka konsep lalu Posting.`,
          'info'
        ),
      };
    });

    return draft;
  };

  const updateSptConcept = (sptId: string, patch: Partial<SptReturn>) => {
    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        spts: prev.spts.map((s) =>
          s.id === sptId && s.status === 'KONSEP' ? { ...s, ...patch, posted: false } : s
        ),
      };
    });
  };

  const postSptPrepopulated = (sptId: string) => {
    setSandbox((prev) => {
      if (!prev) return prev;
      const target = prev.spts.find((s) => s.id === sptId);
      if (!target || target.status !== 'KONSEP') return prev;
      const figures = computeSptFigures(prev, target);
      return {
        ...prev,
        spts: prev.spts.map((s) => (s.id === sptId ? { ...s, ...figures, posted: true } : s)),
        activities: pushActivity(
          prev,
          'SPT diposting',
          'Data e-Faktur dan e-Bupot ditarik ke konsep SPT.',
          'success'
        ),
      };
    });
  };

  const submitSptReturn = (
    sptId: string,
    payMethod: 'BILLING' | 'DEPOSIT'
  ): { ok: boolean; message: string; spt?: SptReturn } => {
    if (!sandbox) return { ok: false, message: 'Sesi belum aktif.' };
    const target = sandbox.spts.find((s) => s.id === sptId);
    if (!target) return { ok: false, message: 'Data SPT tidak ditemukan.' };

    const today = todayIso();
    const kapInfo =
      target.jenis === 'PPN_MASA'
        ? { kap: '411211', kjs: '100', uraian: 'PPN Dalam Negeri Masa', kat: 'PPN' as const, jt: '2026-12-31' }
        : target.jenis === 'PPH21_MASA'
        ? { kap: '411121', kjs: '100', uraian: 'PPh Pasal 21 Masa', kat: 'PPH21' as const, jt: '2026-12-15' }
        : { kap: '411125', kjs: '200', uraian: 'PPh Pasal 29 Orang Pribadi', kat: 'PPH21' as const, jt: '2027-03-31' };

    if (target.kurangBayar <= 0) {
      const bpeNomor = generateBpeNumber();
      const updatedSpt: SptReturn = {
        ...target,
        status: 'DILAPORKAN',
        bpeNomor,
        tanggalLapor: today,
        metodePelunasan: 'NIHIL_LB',
      };
      setSandbox((prev) => {
        if (!prev) return prev;
        const nextLedger = [...prev.ledger];
        if (target.kurangBayar < 0) {
          nextLedger.unshift({
            id: generateId('LDG'),
            tanggal: today,
            referensi: bpeNomor,
            kapKjs: `${kapInfo.kap}-${kapInfo.kjs}`,
            masaPajak: target.masaPajak,
            deskripsi: 'Kompensasi lebih bayar SPT',
            debit: 0,
            kredit: Math.abs(target.kurangBayar),
            kategori: kapInfo.kat,
          });
        }
        return {
          ...prev,
          spts: prev.spts.map((s) => (s.id === sptId ? updatedSpt : s)),
          ledger: nextLedger,
          activities: pushActivity(prev, `SPT dilaporkan (${bpeNomor})`, 'BPE terbit.', 'success'),
        };
      });
      return { ok: true, message: 'SPT dilaporkan.', spt: updatedSpt };
    }

    if (payMethod === 'DEPOSIT') {
      if (sandbox.depositBalance < target.kurangBayar) {
        return {
          ok: false,
          message: `Saldo deposit ${formatRupiah(sandbox.depositBalance)} belum cukup. Tambah deposit atau buat kode billing.`,
        };
      }
      const bpeNomor = generateBpeNumber();
      const pbkRef = `PBK-${generateNtpn16().slice(4)}`;
      const updatedSpt: SptReturn = {
        ...target,
        status: 'DILAPORKAN',
        bpeNomor,
        ntpn: pbkRef,
        tanggalLapor: today,
        metodePelunasan: 'DEPOSIT',
      };
      setSandbox((prev) => {
        if (!prev) return prev;
        const debitEntry: LedgerEntry = {
          id: generateId('LDG'),
          tanggal: today,
          referensi: bpeNomor,
          kapKjs: `${kapInfo.kap}-${kapInfo.kjs}`,
          masaPajak: target.masaPajak,
          deskripsi: 'Kewajiban SPT kurang bayar',
          debit: target.kurangBayar,
          kredit: 0,
          kategori: kapInfo.kat,
        };
        const pbkEntry: LedgerEntry = {
          id: generateId('LDG'),
          tanggal: today,
          referensi: pbkRef,
          kapKjs: '411618-100',
          masaPajak: target.masaPajak,
          deskripsi: `Pemindahbukuan deposit untuk ${bpeNomor}`,
          debit: 0,
          kredit: target.kurangBayar,
          kategori: 'DEPOSIT',
        };
        return {
          ...prev,
          depositBalance: prev.depositBalance - target.kurangBayar,
          spts: prev.spts.map((s) => (s.id === sptId ? updatedSpt : s)),
          ledger: [pbkEntry, debitEntry, ...prev.ledger],
          activities: pushActivity(
            prev,
            `SPT lunas via deposit (${bpeNomor})`,
            `Terpotong ${formatRupiah(target.kurangBayar)} dari deposit.`,
            'success'
          ),
        };
      });
      return { ok: true, message: 'SPT lunas dan dilaporkan.', spt: updatedSpt };
    }

    const newBilling: BillingCode = {
      id: generateId('BIL'),
      kodeBilling: generateBillingCode15(),
      kap: kapInfo.kap,
      kjs: kapInfo.kjs,
      uraianKap: kapInfo.uraian,
      masaPajak: target.masaPajak,
      nominal: target.kurangBayar,
      tanggalBuat: today,
      jatuhTempo: kapInfo.jt,
      status: 'BELUM_BAYAR',
      linkedSptId: target.id,
    };
    const waitingSpt: SptReturn = {
      ...target,
      status: 'MENUNGGU_PEMBAYARAN',
      billingId: newBilling.id,
      metodePelunasan: 'BILLING',
    };
    setSandbox((prev) => {
      if (!prev) return prev;
      const debitEntry: LedgerEntry = {
        id: generateId('LDG'),
        tanggal: today,
        referensi: newBilling.kodeBilling,
        kapKjs: `${kapInfo.kap}-${kapInfo.kjs}`,
        masaPajak: target.masaPajak,
        deskripsi: 'Tagihan SPT kurang bayar',
        debit: target.kurangBayar,
        kredit: 0,
        kategori: kapInfo.kat,
      };
      return {
        ...prev,
        spts: prev.spts.map((s) => (s.id === sptId ? waitingSpt : s)),
        billings: [newBilling, ...prev.billings],
        ledger: [debitEntry, ...prev.ledger],
        activities: pushActivity(
          prev,
          `Kode billing terbit (${newBilling.kodeBilling})`,
          `Nominal ${formatRupiah(target.kurangBayar)}.`,
          'warning'
        ),
      };
    });
    return {
      ok: true,
      message: `Kode billing ${newBilling.kodeBilling} dibuat. Lunasi di menu Pembayaran.`,
      spt: waitingSpt,
    };
  };

  const createManualBilling = (payload: {
    kap: string;
    kjs: string;
    uraianKap: string;
    masaPajak: string;
    nominal: number;
    isDepositTopUp?: boolean;
  }): BillingCode => {
    const newBilling: BillingCode = {
      id: generateId('BIL'),
      kodeBilling: generateBillingCode15(),
      kap: payload.kap,
      kjs: payload.kjs,
      uraianKap: payload.uraianKap,
      masaPajak: payload.masaPajak,
      nominal: Math.max(0, Math.round(payload.nominal)),
      tanggalBuat: todayIso(),
      jatuhTempo: payload.kap === '411211' ? '2026-12-31' : '2026-12-15',
      status: 'BELUM_BAYAR',
      isDepositTopUp: payload.isDepositTopUp || payload.kap === '411618',
    };
    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        billings: [newBilling, ...prev.billings],
        activities: pushActivity(
          prev,
          `Kode billing dibuat (${newBilling.kodeBilling})`,
          `${payload.kap}-${payload.kjs} senilai ${formatRupiah(newBilling.nominal)}.`,
          'info'
        ),
      };
    });
    return newBilling;
  };

  const simulatePayBilling = (billingId: string) => {
    setSandbox((prev) => {
      if (!prev) return prev;
      const bil = prev.billings.find((b) => b.id === billingId);
      if (!bil || bil.status === 'LUNAS') return prev;

      const ntpn = generateNtpn16();
      const today = todayIso();
      const updatedBillings = prev.billings.map((b) =>
        b.id === billingId ? { ...b, status: 'LUNAS' as const, ntpn } : b
      );

      let nextDeposit = prev.depositBalance;
      let nextSpts = prev.spts;
      let desc = `Pembayaran billing ${bil.kodeBilling}`;
      const kategori: LedgerEntry['kategori'] =
        bil.kap === '411618' ? 'DEPOSIT' : bil.kap === '411211' ? 'PPN' : 'PPH21';

      if (bil.isDepositTopUp || bil.kap === '411618') {
        nextDeposit += bil.nominal;
        desc = `Isi deposit (${bil.kodeBilling})`;
      }

      let bpeGenerated = '';
      if (bil.linkedSptId) {
        bpeGenerated = generateBpeNumber();
        nextSpts = prev.spts.map((s) =>
          s.id === bil.linkedSptId
            ? {
                ...s,
                status: 'DILAPORKAN' as const,
                ntpn,
                bpeNomor: bpeGenerated,
                tanggalLapor: today,
              }
            : s
        );
        desc = `Pelunasan SPT (${bpeGenerated})`;
      }

      const creditEntry: LedgerEntry = {
        id: generateId('LDG'),
        tanggal: today,
        referensi: ntpn,
        kapKjs: `${bil.kap}-${bil.kjs}`,
        masaPajak: bil.masaPajak,
        deskripsi: desc,
        debit: 0,
        kredit: bil.nominal,
        kategori,
      };

      return {
        ...prev,
        depositBalance: nextDeposit,
        billings: updatedBillings,
        spts: nextSpts,
        ledger: [creditEntry, ...prev.ledger],
        activities: pushActivity(
          prev,
          `Pembayaran lunas (${ntpn})`,
          bpeGenerated
            ? `SPT dilaporkan (${bpeGenerated}).`
            : `Setoran ${formatRupiah(bil.nominal)} tercatat.`,
          'success'
        ),
      };
    });
  };

  const missionProgress = computeMissionProgress(sandbox);

  return (
    <CoretaxContext.Provider
      value={{
        student,
        sandbox,
        cases,
        refreshCases,
        loginWithEmail,
        registerFellowPassword,
        loginStudent,
        logoutStudent,
        startPresetCase,
        startCustomCase,
        exitToLobby,
        resetCurrentCase,
        switchRole,
        updatePassphrase,
        createOutputInvoice,
        approveOutputInvoice,
        simulateVendorPrepopulatedInvoice,
        toggleInputInvoiceCreditable,
        createBupot,
        createSptDraft,
        updateSptConcept,
        postSptPrepopulated,
        submitSptReturn,
        createManualBilling,
        simulatePayBilling,
        missionProgress,
      }}
    >
      {children}
    </CoretaxContext.Provider>
  );
};

export function useCoretax(): CoretaxContextValue {
  const ctx = useContext(CoretaxContext);
  if (!ctx) {
    throw new Error('useCoretax must be used within CoretaxProvider');
  }
  return ctx;
}
