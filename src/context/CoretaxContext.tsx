import React, { createContext, useContext, useEffect, useState } from 'react';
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
import { calculatePph21AnnualUuHpp, calculatePph21Ter, calculatePpn, formatRupiah } from '../utils/taxCalculator';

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
  createSptDraft: (jenis: SptKind, masaPajak: string, annualNetoOverride?: number) => SptReturn;
  submitSptReturn: (sptId: string, payMethod: 'BILLING' | 'DEPOSIT') => { ok: boolean; message: string; spt?: SptReturn };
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
      judul: 'Sesi Simulator Dimulai',
      detail: `Memuat studi kasus "${caseTitle}" (${initialMode === 'BADAN' ? `Impersonate ${profile.namaBadan}` : profile.namaOp}).`,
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
      deskripsi: 'Saldo Awal Deposit Pajak (Setoran Awal Kasus)',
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

  useEffect(() => {
    if (student) {
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(student));
    } else {
      localStorage.removeItem(STUDENT_STORAGE_KEY);
    }
  }, [student]);

  useEffect(() => {
    if (student && sandbox) {
      localStorage.setItem(sandboxStorageKey(student.nim), JSON.stringify(sandbox));
    } else if (student && !sandbox) {
      localStorage.removeItem(sandboxStorageKey(student.nim));
    }
  }, [student, sandbox]);

  const loginStudent = (rec: StudentRecord) => {
    setStudent(rec);
    try {
      const existing = localStorage.getItem(sandboxStorageKey(rec.nim));
      setSandbox(existing ? (JSON.parse(existing) as SandboxState) : null);
    } catch {
      setSandbox(null);
    }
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
    setSandbox(null);
  };

  const resetCurrentCase = () => {
    if (!sandbox) return;
    const preset = CASE_PRESETS.find((p) => p.id === sandbox.caseId);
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

  const pushActivity = (prev: SandboxState, judul: string, detail: string, tipe: ActivityLog['tipe'] = 'info'): ActivityLog[] => {
    return [{ id: generateId('ACT'), waktu: nowTimeLabel(), judul, detail, tipe }, ...prev.activities].slice(0, 25);
  };

  const switchRole = (role: TaxpayerRoleMode) => {
    setSandbox((prev) => {
      if (!prev || prev.activeRole === role) return prev;
      return {
        ...prev,
        activeRole: role,
        activities: pushActivity(
          prev,
          role === 'BADAN' ? 'Impersonate WP Badan Aktif' : 'Kembali ke Profil WP Orang Pribadi',
          role === 'BADAN'
            ? `Bertindak atas nama ${prev.profile.namaBadan} (${prev.profile.npwpBadan16}).`
            : `Aktif sebagai ${prev.profile.namaOp} (${prev.profile.npwpOp16}).`,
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
          'Kode Otorisasi DJP (Passphrase) Diperbarui',
          'Passphrase tanda tangan elektronik berhasil diperbarui di Portal Saya.',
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
      nomorFaktur: 'DRAFT (Menunggu Approval)',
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
          'Draft Faktur Keluaran Dibuat',
          `Kode ${payload.kodeTransaksi} untuk ${payload.lawanNama} (PPN ${formatRupiah(calc.ppnNominal)}).`,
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
          'e-Faktur Disetujui (17 Digit Otomatis)',
          `Nomor Faktur ${approvedNum} terbit otomatis oleh sistem Coretax (PER-11/PJ/2025).`,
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
          'Faktur Masukan Prepopulated Diterima',
          `Dari ${vendorNama} (${nomorFaktur}) — PPN ${formatRupiah(calc.ppnNominal)} otomatis masuk.`,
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
          `e-Bupot ${newSlip.nomorBupot} Terbit`,
          `${payload.penerimaNama} — Potongan PPh ${formatRupiah(pphTerutang)} otomatis ter-populate ke SPT.`,
          'success'
        ),
      };
    });
  };

  const createSptDraft = (jenis: SptKind, masaPajak: string, annualNetoOverride?: number): SptReturn => {
    const current = sandbox;
    const id = generateId('SPT');
    let draft: SptReturn = {
      id,
      jenis,
      masaPajak,
      tahunPajak: 2026,
      status: 'KONSEP',
      pajakTerutang: 0,
      kurangBayar: 0,
    };

    if (current) {
      if (jenis === 'PPN_MASA') {
        const pk = current.invoices
          .filter((i) => i.direction === 'KELUARAN' && i.status === 'APPROVED' && i.masaPajak === masaPajak)
          .reduce((sum, i) => sum + i.ppnNominal, 0);
        const pm = current.invoices
          .filter((i) => i.direction === 'MASUKAN' && i.dikreditkan && i.masaPajak === masaPajak)
          .reduce((sum, i) => sum + i.ppnNominal, 0);
        draft = {
          ...draft,
          pajakKeluaran: pk,
          pajakMasukan: pm,
          pajakTerutang: pk,
          kurangBayar: pk - pm,
        };
      } else if (jenis === 'PPH21_MASA') {
        const totalPph21 = current.bupots
          .filter(
            (b) =>
              (b.category === 'PPH21_TER' || b.category === 'PPH21_TAHUNAN') &&
              b.status === 'TERBIT' &&
              b.masaPajak === masaPajak
          )
          .reduce((sum, b) => sum + b.pphTerutang, 0);
        draft = {
          ...draft,
          pajakTerutang: totalPph21,
          kurangBayar: totalPph21,
        };
      } else {
        const neto = annualNetoOverride ?? 750_000_000;
        const annual = calculatePph21AnnualUuHpp(neto, current.profile.ptkpStatus);
        const kredit = current.bupots
          .filter((b) => b.status === 'TERBIT')
          .reduce((sum, b) => sum + b.pphTerutang, 0);
        draft = {
          ...draft,
          masaPajak: 'Tahunan-2026',
          penghasilanNeto: annual.penghasilanNeto,
          ptkpNominal: annual.ptkpNominal,
          pkpNominal: annual.pkpNominal,
          kreditPajak: kredit,
          pajakTerutang: annual.pphSetahun,
          kurangBayar: annual.pphSetahun - kredit,
        };
      }
    }

    setSandbox((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        spts: [draft, ...prev.spts],
        activities: pushActivity(
          prev,
          `Konsep SPT ${jenis.replace(/_/g, ' ')} Dibuat`,
          `Auto-populated masa ${draft.masaPajak}. Posisi: ${
            draft.kurangBayar > 0
              ? `Kurang Bayar ${formatRupiah(draft.kurangBayar)}`
              : draft.kurangBayar < 0
              ? `Lebih Bayar ${formatRupiah(Math.abs(draft.kurangBayar))}`
              : 'Nihil'
          }.`,
          'info'
        ),
      };
    });

    return draft;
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

    // Case A: Nihil or Lebih Bayar -> immediate BPE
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
            deskripsi: `Kompensasi Lebih Bayar SPT ${target.jenis.replace(/_/g, ' ')}`,
            debit: 0,
            kredit: Math.abs(target.kurangBayar),
            kategori: kapInfo.kat,
          });
        }
        return {
          ...prev,
          spts: prev.spts.map((s) => (s.id === sptId ? updatedSpt : s)),
          ledger: nextLedger,
          activities: pushActivity(
            prev,
            `SPT Dilaporkan (${bpeNomor})`,
            `SPT ${target.jenis.replace(/_/g, ' ')} disahkan dengan Passphrase KO DJP.`,
            'success'
          ),
        };
      });
      return { ok: true, message: 'SPT berhasil dilaporkan & BPE terbit!', spt: updatedSpt };
    }

    // Case B: Kurang Bayar paid immediately using Deposit Pajak (411618-100)
    if (payMethod === 'DEPOSIT') {
      if (sandbox.depositBalance < target.kurangBayar) {
        return {
          ok: false,
          message: `Saldo Deposit Pajak (${formatRupiah(sandbox.depositBalance)}) tidak cukup untuk melunasi ${formatRupiah(
            target.kurangBayar
          )}. Silakan Top-Up Deposit dulu di menu Pembayaran atau gunakan Kode Billing.`,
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
          deskripsi: `Kewajiban SPT Kurang Bayar (${target.jenis.replace(/_/g, ' ')})`,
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
          deskripsi: `Pemindahbukuan Deposit Pajak untuk Pelunasan ${bpeNomor}`,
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
            `SPT Lunas via Deposit Pajak (${bpeNomor})`,
            `Pemindahbukuan ${formatRupiah(target.kurangBayar)} dari Deposit 411618-100 berhasil. Sisa deposit: ${formatRupiah(
              prev.depositBalance - target.kurangBayar
            )}.`,
            'success'
          ),
        };
      });
      return { ok: true, message: 'Pelunasan via Deposit Pajak berhasil & BPE terbit!', spt: updatedSpt };
    }

    // Case C: Kurang Bayar -> Auto Generate Billing 15 digit & set status MENUNGGU_PEMBAYARAN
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
        deskripsi: `Tagihan SPT Kurang Bayar (${target.jenis.replace(/_/g, ' ')})`,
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
          `Kode Billing Otomatis Terbit (${newBilling.kodeBilling})`,
          `SPT berstatus Menunggu Pembayaran sebesar ${formatRupiah(target.kurangBayar)}. Lunasi di menu Pembayaran.`,
          'warning'
        ),
      };
    });
    return {
      ok: true,
      message: `Kode Billing ${newBilling.kodeBilling} otomatis terbit! Silakan lunasi di menu Pembayaran.`,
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
          `Kode Billing Mandiri Dibuat (${newBilling.kodeBilling})`,
          `${payload.kap}-${payload.kjs} ${payload.uraianKap} senilai ${formatRupiah(newBilling.nominal)}.`,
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
      let desc = `Pembayaran Billing ${bil.kodeBilling} (${bil.uraianKap})`;
      let kategori: LedgerEntry['kategori'] =
        bil.kap === '411618' ? 'DEPOSIT' : bil.kap === '411211' ? 'PPN' : 'PPH21';

      if (bil.isDepositTopUp || bil.kap === '411618') {
        nextDeposit += bil.nominal;
        desc = `Top-Up Deposit Pajak (Billing ${bil.kodeBilling})`;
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
        desc = `Pelunasan SPT via Billing ${bil.kodeBilling} (Terbit ${bpeGenerated})`;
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
          `Pembayaran Lunas — ${ntpn}`,
          bpeGenerated
            ? `Billing ${bil.kodeBilling} lunas ${formatRupiah(bil.nominal)}. SPT otomatis Dilaporkan (${bpeGenerated}).`
            : `Setoran ${formatRupiah(bil.nominal)} tercatat di sisi Kredit Buku Besar.`,
          'success'
        ),
      };
    });
  };

  const missionProgress = (() => {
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
  })();

  return (
    <CoretaxContext.Provider
      value={{
        student,
        sandbox,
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
