import React, { useEffect, useMemo, useState } from 'react';
import { Download, Plus, Search, Trash2, Upload } from 'lucide-react';
import { CustomSelect } from '../components/CustomSelect';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus, SptKind, TaxpayerRoleMode } from '../types/coretax';
import {
  calculatePph21AnnualUuHpp,
  calculatePph21Ter,
  calculatePpn,
  formatRupiah,
  formatThousands,
  parseDigits,
} from '../utils/taxCalculator';

export type DosenSubView = 'monitoring' | 'mahasiswa' | 'kasus';

interface EvaluationResult {
  status: 'BELUM' | 'BENAR' | 'SALAH' | 'TERLAPOR';
  score: number | null;
  diff: number | null;
  expectedJenis: SptKind | null;
  expectedKurangBayar: number | null;
}

interface AnswerKeyInfo {
  expectedJenis: SptKind;
  expectedKurangBayar: number | null;
  summary: string;
}

interface StudentRow {
  id: number;
  nim: string;
  email: string | null;
  nama: string;
  kelas: string;
  prodi: string | null;
  caseTitle: string | null;
  depositBalance: number;
  missionCompleted: number;
  reportedSptCount: number;
  progressPercent: number;
  stepsDone: number;
  stepsTotal: number;
  stage: string;
  durationMinutes: number | null;
  updatedAt: string | null;
  lastActiveIso: string | null;
  evaluation: EvaluationResult;
}

interface OverviewData {
  summary: {
    totalStudents: number;
    activeSessions: number;
    reportedSpt: number;
    totalCases: number;
    averageProgress: number;
  };
  classes: string[];
  students: StudentRow[];
  submissions: {
    id: number;
    nim: string;
    nama: string;
    kelas: string;
    caseTitle: string;
    wpNama: string;
    wpNpwp: string;
    jenis: string;
    masaPajak: string;
    status: string;
    kurangBayar: number;
    bpeNomor: string | null;
    tanggalLapor: string | null;
    evaluation: EvaluationResult;
  }[];
  cases: {
    id: number;
    slug: string;
    judul: string;
    deskripsi: string;
    initialMode: TaxpayerRoleMode;
    initialDeposit: number;
    isActive: boolean;
    targetClass?: string;
    durationLimitMinutes?: number;
    profile: {
      namaOp: string;
      namaBadan: string;
      ptkpStatus: PtkpStatus;
      isPkp: boolean;
    };
    answerKey: AnswerKeyInfo | null;
  }[];
}

interface ParsedImportRow {
  nim: string;
  nama: string;
  kelas: string;
  email?: string;
  prodi?: string;
}

const PTKP_LIST: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

const formatDuration = (minutes: number | null): string => {
  if (minutes === null) return '-';
  if (minutes < 1) return '< 1 menit';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} menit`;
  return m === 0 ? `${h} jam` : `${h} jam ${m} menit`;
};

const formatLastActive = (iso: string | null): string => {
  if (!iso) return '-';
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
};

const formatJenis = (jenis: string): string => {
  if (jenis === 'PPN_MASA') return 'SPT Masa PPN';
  if (jenis === 'PPH21_MASA') return 'SPT Masa PPh 21';
  return 'SPT Tahunan OP';
};

const formatStatus = (status: string): string => {
  if (status === 'DILAPORKAN') return 'Dilaporkan';
  if (status === 'MENUNGGU_PEMBAYARAN') return 'Menunggu bayar';
  return 'Konsep';
};

const parseStudentImportText = (raw: string): ParsedImportRow[] => {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const rows: ParsedImportRow[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const delim = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
    const cols = line.split(delim).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 3) continue;

    // Skip header row
    const firstLower = cols[0].toLowerCase();
    if (i === 0 && (firstLower === 'nim' || firstLower === 'no_induk')) {
      continue;
    }

    const [nim, nama, kelas, email, prodi] = cols;
    if (!nim || !nama || !kelas) continue;
    rows.push({
      nim,
      nama,
      kelas: kelas.toUpperCase(),
      email: email || undefined,
      prodi: prodi || undefined,
    });
  }
  return rows;
};

interface DosenDashboardPageProps {
  subView?: DosenSubView;
}

export const DosenDashboardPage: React.FC<DosenDashboardPageProps> = ({
  subView = 'monitoring',
}) => {
  const { refreshCases } = useCoretax();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Shared class + search filter
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [searchText, setSearchText] = useState('');

  // Case form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [savingCase, setSavingCase] = useState(false);
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [namaOp, setNamaOp] = useState('Andi Wijaya');
  const [npwpOp16, setNpwpOp16] = useState('3273011205850009');
  const [ptkpStatus, setPtkpStatus] = useState<PtkpStatus>('K/1');
  const [namaBadan, setNamaBadan] = useState('PT Sukses Mandiri');
  const [npwpBadan16, setNpwpBadan16] = useState('0123456789019000');
  const [isPkp, setIsPkp] = useState(true);
  const [initialDeposit, setInitialDeposit] = useState('5000000');
  const [initialMode, setInitialMode] = useState<TaxpayerRoleMode>('BADAN');
  const [targetClass, setTargetClass] = useState('ALL');
  const [durationLimitMinutes, setDurationLimitMinutes] = useState('60');
  const [scenarioKind, setScenarioKind] = useState<SptKind>('PPN_MASA');
  const [penjualan, setPenjualan] = useState('100000000');
  const [pembelian, setPembelian] = useState('40000000');
  const [kodeTransaksi] = useState<'04' | '01' | '08'>('04');
  const [brutoBulanan, setBrutoBulanan] = useState('20000000');
  const [netoSetahun, setNetoSetahun] = useState('250000000');

  // Student form & import state
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [stuNim, setStuNim] = useState('');
  const [stuNama, setStuNama] = useState('');
  const [stuKelas, setStuKelas] = useState('2IF01');
  const [stuEmail, setStuEmail] = useState('');
  const [stuProdi, setStuProdi] = useState('D3 Sistem Informasi');

  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState('');

  const fetchOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/dosen/overview', {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Gagal memuat data.');
      const json = (await res.json()) as OverviewData;
      setData(json);
    } catch {
      setError('Data belum bisa dimuat. Tekan Muat ulang untuk mencoba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOverview();
  }, []);

  const filteredStudents = useMemo(() => {
    if (!data) return [];
    const q = searchText.trim().toLowerCase();
    return data.students.filter((s) => {
      const matchClass = selectedClass === 'ALL' || s.kelas === selectedClass;
      const matchSearch =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q) ||
        s.kelas.toLowerCase().includes(q);
      return matchClass && matchSearch;
    });
  }, [data, selectedClass, searchText]);

  const filteredSubmissions = useMemo(() => {
    if (!data) return [];
    const q = searchText.trim().toLowerCase();
    return data.submissions.filter((sub) => {
      const matchClass = selectedClass === 'ALL' || sub.kelas === selectedClass;
      const matchSearch =
        !q || sub.nama.toLowerCase().includes(q) || sub.nim.toLowerCase().includes(q);
      return matchClass && matchSearch;
    });
  }, [data, selectedClass, searchText]);

  const filteredAvgProgress = useMemo(() => {
    if (filteredStudents.length === 0) return 0;
    const sum = filteredStudents.reduce((acc, s) => acc + s.progressPercent, 0);
    return Math.round(sum / filteredStudents.length);
  }, [filteredStudents]);

  const parsedImportRows = useMemo(() => parseStudentImportText(importText), [importText]);

  const answerKeyPreview = useMemo(() => {
    if (scenarioKind === 'PPN_MASA') {
      const pk = calculatePpn(Number(penjualan) || 0, kodeTransaksi).ppnNominal;
      const pm = calculatePpn(Number(pembelian) || 0, '04').ppnNominal;
      const kb = Math.max(0, pk - pm);
      return `PPN Keluaran ${formatRupiah(pk)} - PPN Masukan ${formatRupiah(pm)} = Kurang Bayar ${formatRupiah(kb)}`;
    }
    if (scenarioKind === 'PPH_TAHUNAN_OP') {
      const res = calculatePph21AnnualUuHpp(Number(netoSetahun) || 0, ptkpStatus);
      return `PKP ${formatRupiah(res.pkpNominal)} (${ptkpStatus}) -> PPh Setahun ${formatRupiah(res.pphSetahun)}`;
    }
    const ter = calculatePph21Ter(Number(brutoBulanan) || 0, ptkpStatus);
    return `TER Kategori ${ter.kategori} (${ter.tarifPersen}%) -> PPh 21 Masa ${formatRupiah(ter.pphTerutang)}`;
  }, [scenarioKind, penjualan, pembelian, kodeTransaksi, brutoBulanan, netoSetahun, ptkpStatus]);

  const renderEvalBadge = (ev: EvaluationResult) => {
    if (ev.status === 'BELUM') {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2F1EF] text-[#011E60]/55">
          Belum lapor
        </span>
      );
    }
    if (ev.status === 'BENAR' || ev.status === 'TERLAPOR') {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#1E7A4C]">
          Benar · {ev.score ?? 100}%
        </span>
      );
    }
    return (
      <div>
        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-[#B3261E]">
          Perlu cek · {ev.score ?? 0}%
        </span>
        {ev.diff !== null && ev.diff > 0 && (
          <div className="text-[11px] text-[#B3261E]/80 mt-0.5">
            Selisih {formatRupiah(ev.diff)}
          </div>
        )}
      </div>
    );
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingCase) return;
    setSavingCase(true);
    try {
      const res = await fetch('/api/dosen/cases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          judul,
          deskripsi,
          namaOp,
          npwpOp16,
          ptkpStatus,
          namaBadan,
          npwpBadan16,
          isPkp,
          initialDeposit: Number(initialDeposit) || 0,
          initialMode,
          targetClass,
          durationLimitMinutes: Number(durationLimitMinutes) || 0,
          scenarioKind,
          penjualan: Number(penjualan) || 0,
          pembelian: Number(pembelian) || 0,
          kodeTransaksi,
          brutoBulanan: Number(brutoBulanan) || 0,
          netoSetahun: Number(netoSetahun) || 0,
        }),
      });
      if (res.ok) {
        setJudul('');
        setDeskripsi('');
        setShowCreateForm(false);
        await Promise.all([fetchOverview(), refreshCases()]);
      }
    } finally {
      setSavingCase(false);
    }
  };

  const handleToggleCase = async (id: number) => {
    const res = await fetch(`/api/dosen/cases/${id}/toggle`, {
      method: 'PATCH',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      await Promise.all([fetchOverview(), refreshCases()]);
    }
  };

  const handleDeleteCase = async (id: number) => {
    const res = await fetch(`/api/dosen/cases/${id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      await Promise.all([fetchOverview(), refreshCases()]);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingStudent) return;
    setSavingStudent(true);
    try {
      const res = await fetch('/api/dosen/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          nim: stuNim,
          nama: stuNama,
          kelas: stuKelas,
          email: stuEmail || null,
          prodi: stuProdi || null,
        }),
      });
      if (res.ok) {
        setStuNim('');
        setStuNama('');
        setStuEmail('');
        setShowAddStudent(false);
        await fetchOverview();
      }
    } finally {
      setSavingStudent(false);
    }
  };

  const handleDeleteStudent = async (id: number) => {
    const res = await fetch(`/api/dosen/students/${id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
        setImportFeedback('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const csv = [
      'nim,nama,kelas,email,prodi',
      '250414011,Rina Wulandari,2IF01,250414011@fellow.lpkia.ac.id,D3 Sistem Informasi',
      '250414012,Fajar Nugraha,2IF02,250414012@fellow.lpkia.ac.id,D3 Sistem Informasi',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_mahasiswa_coretax.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = async () => {
    if (parsedImportRows.length === 0 || importing) return;
    setImporting(true);
    setImportFeedback('');
    try {
      const res = await fetch('/api/dosen/students/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ rows: parsedImportRows }),
      });
      if (!res.ok) throw new Error('Import gagal');
      const result = (await res.json()) as { created: number; updated: number };
      setImportFeedback(
        `Berhasil import: ${result.created} mahasiswa baru ditambahkan, ${result.updated} diperbarui.`
      );
      setImportText('');
      await fetchOverview();
    } catch {
      setImportFeedback('Gagal mengimport data. Pastikan format NIM, Nama, dan Kelas benar.');
    } finally {
      setImporting(false);
    }
  };

  const renderFilterBar = () => (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-[210px] flex-1 sm:flex-none">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#011E60]/40 pointer-events-none"
        />
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Cari nama atau NIM..."
          className="input-field pl-9 bg-white text-sm"
        />
      </div>
      <CustomSelect
        value={selectedClass}
        onChange={setSelectedClass}
        ariaLabel="Filter kelas"
        className="w-auto min-w-[175px]"
        options={[
          { value: 'ALL', label: `Semua kelas (${data?.summary.totalStudents ?? 0})` },
          ...(data?.classes ?? []).map((cls) => ({
            value: cls,
            label: `Kelas ${cls}`,
          })),
        ]}
      />
      <button
        type="button"
        onClick={() => void fetchOverview()}
        disabled={loading}
        className="btn-secondary"
      >
        Muat ulang
      </button>
    </div>
  );

  // TAB 3: KELOLA STUDI KASUS
  if (subView === 'kasus') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#011E60] text-[#F2F1EF] p-5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#F2F1EF]/70">
              <span className="w-2 h-2 rounded-full bg-[#F7B700]" />
              Studi kasus aktif
            </div>
            <div className="text-2xl font-bold">{data?.summary.totalCases ?? 0}</div>
          </div>
          <div className="card-surface p-5 space-y-1">
            <div className="text-xs font-semibold text-[#6A7FC0]">Total semua kasus</div>
            <div className="text-2xl font-bold text-[#011E60]">{data?.cases.length ?? 0}</div>
          </div>
        </div>

        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#011E60]">Kelola studi kasus</h2>
              <p className="text-xs text-[#011E60]/60">
                Studi kasus aktif otomatis muncul di sidebar dan halaman pilihan mahasiswa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="btn-primary gap-1.5"
            >
              <Plus size={16} strokeWidth={2} />
              {showCreateForm ? 'Tutup form' : 'Buat studi kasus'}
            </button>
          </div>

          {showCreateForm && (
            <form
              onSubmit={handleCreateCase}
              className="p-5 rounded-xl bg-[#F2F1EF]/75 border border-[#011E60]/12 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Judul studi kasus
                  </label>
                  <input
                    type="text"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    placeholder="Contoh: Kasus 4 — PPh 23 & e-Faktur Jasa"
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Deskripsi singkat
                  </label>
                  <input
                    type="text"
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    placeholder="Ringkasan skenario yang harus dikerjakan mahasiswa"
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Nama WP orang pribadi
                  </label>
                  <input
                    type="text"
                    value={namaOp}
                    onChange={(e) => setNamaOp(e.target.value)}
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">NPWP OP</label>
                    <input
                      type="text"
                      value={npwpOp16}
                      onChange={(e) => setNpwpOp16(e.target.value)}
                      maxLength={16}
                      required
                      className="input-field bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">PTKP</label>
                    <CustomSelect
                      value={ptkpStatus}
                      onChange={(val) => setPtkpStatus(val as PtkpStatus)}
                      ariaLabel="PTKP"
                      options={PTKP_LIST.map((p) => ({ value: p, label: p }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Nama WP badan
                  </label>
                  <input
                    type="text"
                    value={namaBadan}
                    onChange={(e) => setNamaBadan(e.target.value)}
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      NPWP Badan
                    </label>
                    <input
                      type="text"
                      value={npwpBadan16}
                      onChange={(e) => setNpwpBadan16(e.target.value)}
                      maxLength={16}
                      required
                      className="input-field bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      Mode awal
                    </label>
                    <CustomSelect
                      value={initialMode}
                      onChange={(val) => setInitialMode(val as TaxpayerRoleMode)}
                      ariaLabel="Mode awal"
                      options={[
                        { value: 'BADAN', label: 'WP Badan' },
                        { value: 'OP', label: 'Orang Pribadi' },
                      ]}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Deposit awal (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatThousands(initialDeposit)}
                    onChange={(e) => setInitialDeposit(parseDigits(e.target.value))}
                    className="input-field bg-white"
                  />
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      Target kelas
                    </label>
                    <CustomSelect
                      value={targetClass}
                      onChange={setTargetClass}
                      ariaLabel="Target kelas"
                      options={[
                        { value: 'ALL', label: 'Semua kelas' },
                        ...(data?.classes ?? []).map((cls) => ({
                          value: cls,
                          label: `Kelas ${cls}`,
                        })),
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      Batas waktu pengerjaan (menit, 0 = bebas)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={durationLimitMinutes}
                      onChange={(e) => setDurationLimitMinutes(parseDigits(e.target.value))}
                      placeholder="60"
                      className="input-field bg-white"
                    />
                  </div>
                </div>
                <div className="flex items-end">
                  <label className="inline-flex items-center gap-2 text-sm text-[#011E60] cursor-pointer py-2.5">
                    <input
                      type="checkbox"
                      checked={isPkp}
                      onChange={(e) => setIsPkp(e.target.checked)}
                      className="rounded border-[#011E60]/30"
                    />
                    Berstatus PKP (Pengusaha Kena Pajak)
                  </label>
                </div>
              </div>

              {/* Parameter Soal & Auto-Generate Kunci Jawaban */}
              <div className="p-4 rounded-xl bg-white border border-[#011E60]/12 space-y-3">
                <div className="text-xs font-bold text-[#011E60]">
                  Target & kunci jawaban otomatis (Rule-Based Tax Engine)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      Jenis SPT target
                    </label>
                    <CustomSelect
                      value={scenarioKind}
                      onChange={(val) => setScenarioKind(val as SptKind)}
                      ariaLabel="Jenis SPT target"
                      options={[
                        { value: 'PPN_MASA', label: 'SPT Masa PPN' },
                        { value: 'PPH21_MASA', label: 'SPT Masa PPh 21 (TER)' },
                        { value: 'PPH_TAHUNAN_OP', label: 'SPT Tahunan OP (UU HPP)' },
                      ]}
                    />
                  </div>

                  {scenarioKind === 'PPN_MASA' && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                          Nilai penjualan (Rp)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formatThousands(penjualan)}
                          onChange={(e) => setPenjualan(parseDigits(e.target.value))}
                          className="input-field bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                          Nilai pembelian / PM (Rp)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formatThousands(pembelian)}
                          onChange={(e) => setPembelian(parseDigits(e.target.value))}
                          className="input-field bg-white"
                        />
                      </div>
                    </>
                  )}

                  {scenarioKind === 'PPH21_MASA' && (
                    <div>
                      <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                        Penghasilan bruto bulanan (Rp)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatThousands(brutoBulanan)}
                        onChange={(e) => setBrutoBulanan(parseDigits(e.target.value))}
                        className="input-field bg-white"
                      />
                    </div>
                  )}

                  {scenarioKind === 'PPH_TAHUNAN_OP' && (
                    <div>
                      <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                        Penghasilan neto setahun (Rp)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatThousands(netoSetahun)}
                        onChange={(e) => setNetoSetahun(parseDigits(e.target.value))}
                        className="input-field bg-white"
                      />
                    </div>
                  )}
                </div>
                <div className="text-xs text-[#011E60]/75 bg-[#F2F1EF]/70 px-3 py-2 rounded-lg">
                  <span className="font-semibold text-[#011E60]">Kunci jawaban otomatis: </span>
                  {answerKeyPreview}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" disabled={savingCase} className="btn-primary">
                  {savingCase ? 'Menyimpan...' : 'Simpan studi kasus'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
                  <th className="py-3 pr-4">Judul</th>
                  <th className="py-3 px-3">Wajib pajak</th>
                  <th className="py-3 px-3">Kunci jawaban</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Deposit</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {!data || data.cases.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#011E60]/50">
                      Belum ada studi kasus.
                    </td>
                  </tr>
                ) : (
                  data.cases.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F2F1EF]/50">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#011E60]">{c.judul}</div>
                        <div className="text-xs text-[#011E60]/55 line-clamp-1">{c.deskripsi}</div>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#6A7FC0]/15 text-[#011E60]">
                            {c.targetClass && c.targetClass !== 'ALL' ? `Kelas ${c.targetClass}` : 'Semua kelas'}
                          </span>
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F2F1EF] text-[#011E60]/70">
                            {c.durationLimitMinutes && c.durationLimitMinutes > 0
                              ? `${c.durationLimitMinutes} menit`
                              : 'Waktu bebas'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#011E60]/70">
                        <div>{c.profile.namaBadan}</div>
                        <div className="text-[#011E60]/45">
                          {c.profile.namaOp} ({c.profile.ptkpStatus})
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#011E60]/70 max-w-[240px]">
                        {c.answerKey ? (
                          <div>
                            <div className="font-semibold text-[#011E60]">
                              {formatJenis(c.answerKey.expectedJenis)}
                            </div>
                            <div className="text-[#011E60]/55 line-clamp-2">
                              {c.answerKey.summary}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#011E60]/45">Manual</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleCase(c.id)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                            c.isActive
                              ? 'bg-emerald-50 text-[#1E7A4C]'
                              : 'bg-[#F2F1EF] text-[#011E60]/55'
                          }`}
                        >
                          {c.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-[#011E60]">
                        {formatRupiah(c.initialDeposit)}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteCase(c.id)}
                          aria-label={`Hapus ${c.judul}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#011E60]/45 hover:text-[#B3261E] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 size={16} strokeWidth={1.75} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // TAB 2: DAFTAR MAHASISWA + IMPORT
  if (subView === 'mahasiswa') {
    return (
      <div className="space-y-6">
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#011E60]">Daftar mahasiswa</h2>
              <p className="text-xs text-[#011E60]/60">
                Kelola daftar mahasiswa terdaftar beserta kelas dan akses login `@fellow.lpkia.ac.id`.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowImportPanel((v) => !v);
                  setShowAddStudent(false);
                }}
                className="btn-secondary gap-1.5"
              >
                <Upload size={15} strokeWidth={2} />
                {showImportPanel ? 'Tutup import' : 'Import mahasiswa'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddStudent((v) => !v);
                  setShowImportPanel(false);
                }}
                className="btn-primary gap-1.5"
              >
                <Plus size={16} strokeWidth={2} />
                {showAddStudent ? 'Tutup form' : 'Tambah mahasiswa'}
              </button>
            </div>
          </div>

          {showAddStudent && (
            <form
              onSubmit={handleAddStudent}
              className="p-5 rounded-xl bg-[#F2F1EF]/75 border border-[#011E60]/12 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">NIM</label>
                  <input
                    type="text"
                    value={stuNim}
                    onChange={(e) => setStuNim(e.target.value)}
                    placeholder="250414011"
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Nama lengkap
                  </label>
                  <input
                    type="text"
                    value={stuNama}
                    onChange={(e) => setStuNama(e.target.value)}
                    placeholder="Nama mahasiswa"
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">Kelas</label>
                  <input
                    type="text"
                    value={stuKelas}
                    onChange={(e) => setStuKelas(e.target.value)}
                    placeholder="2IF01"
                    required
                    className="input-field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Email Fellow (opsional)
                  </label>
                  <input
                    type="email"
                    value={stuEmail}
                    onChange={(e) => setStuEmail(e.target.value)}
                    placeholder="Otomatis: {nim}@fellow.lpkia.ac.id"
                    className="input-field bg-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Program studi
                  </label>
                  <input
                    type="text"
                    value={stuProdi}
                    onChange={(e) => setStuProdi(e.target.value)}
                    className="input-field bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" disabled={savingStudent} className="btn-primary">
                  {savingStudent ? 'Menyimpan...' : 'Simpan mahasiswa'}
                </button>
              </div>
            </form>
          )}

          {showImportPanel && (
            <div className="p-5 rounded-xl bg-[#F2F1EF]/75 border border-[#011E60]/12 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#011E60]">
                    Import massal mahasiswa (CSV / Copy-paste Excel)
                  </h3>
                  <p className="text-xs text-[#011E60]/60">
                    Format kolom: <code>nim, nama, kelas, email (opsional), prodi (opsional)</code>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="btn-secondary text-xs gap-1.5"
                  >
                    <Download size={14} />
                    Template CSV
                  </button>
                  <label className="btn-secondary text-xs gap-1.5 cursor-pointer">
                    <Upload size={14} />
                    Pilih file .csv
                    <input
                      type="file"
                      accept=".csv,.txt"
                      onChange={handleCsvFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <textarea
                rows={5}
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportFeedback('');
                }}
                placeholder={
                  'Paste dari Excel atau isi CSV di sini:\n250414011,Rina Wulandari,2IF01\n250414012,Fajar Nugraha,2IF02'
                }
                className="input-field bg-white font-mono text-xs"
              />

              {importFeedback && (
                <p className="text-xs font-medium text-[#1E7A4C]">{importFeedback}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#011E60]/65">
                  Terdeteksi <strong>{parsedImportRows.length}</strong> baris valid siap diimport.
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImportPanel(false)}
                    className="btn-secondary"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleImportSubmit()}
                    disabled={parsedImportRows.length === 0 || importing}
                    className="btn-primary"
                  >
                    {importing ? 'Mengimport...' : `Import ${parsedImportRows.length} mahasiswa`}
                  </button>
                </div>
              </div>
            </div>
          )}

          {renderFilterBar()}

          {error ? (
            <p role="alert" className="text-xs text-[#B3261E]">
              {error}
            </p>
          ) : filteredStudents.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#011E60]/50">
              Tidak ada mahasiswa yang cocok dengan filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
                    <th className="py-3 pr-4">NIM</th>
                    <th className="py-3 px-3">Nama lengkap</th>
                    <th className="py-3 px-3">Kelas</th>
                    <th className="py-3 px-3">Email</th>
                    <th className="py-3 px-3">Program studi</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-[#011E60]/8">
                  {filteredStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-[#F2F1EF]/50">
                      <td className="py-3 pr-4 font-mono text-xs text-[#011E60]">{stu.nim}</td>
                      <td className="py-3 px-3 font-semibold text-[#011E60]">{stu.nama}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#6A7FC0]/15 text-[#011E60]">
                          {stu.kelas}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#011E60]/70">{stu.email ?? '-'}</td>
                      <td className="py-3 px-3 text-xs text-[#011E60]/70">{stu.prodi ?? '-'}</td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteStudent(stu.id)}
                          aria-label={`Hapus ${stu.nama}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#011E60]/45 hover:text-[#B3261E] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 size={16} strokeWidth={1.75} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // TAB 1: MONITORING MAHASISWA (DEFAULT)
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">
            {selectedClass === 'ALL' ? 'Mahasiswa terdaftar' : `Mahasiswa kelas ${selectedClass}`}
          </div>
          <div className="text-2xl font-bold text-[#011E60]">{filteredStudents.length}</div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">Sesi aktif</div>
          <div className="text-2xl font-bold text-[#011E60]">
            {filteredStudents.filter((s) => s.caseTitle !== null).length}
          </div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">SPT dilaporkan</div>
          <div className="text-2xl font-bold text-[#1E7A4C]">
            {filteredSubmissions.filter((s) => s.status === 'DILAPORKAN').length}
          </div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">Rata-rata progres</div>
          <div className="text-2xl font-bold text-[#011E60]">{filteredAvgProgress}%</div>
        </div>
      </div>

      {/* Progres Mahasiswa */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#011E60]">Progres mahasiswa</h2>
          {renderFilterBar()}
        </div>

        {error ? (
          <p role="alert" className="text-xs text-[#B3261E]">
            {error}
          </p>
        ) : filteredStudents.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#011E60]/50">
            Belum ada data mahasiswa yang cocok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
                  <th className="py-3 pr-4">Mahasiswa</th>
                  <th className="py-3 px-3">Kelas</th>
                  <th className="py-3 px-3">Studi kasus</th>
                  <th className="py-3 px-3 min-w-[180px]">Progres</th>
                  <th className="py-3 px-3">Tahap saat ini</th>
                  <th className="py-3 px-3">Penilaian</th>
                  <th className="py-3 px-3 text-right">Waktu pengerjaan</th>
                  <th className="py-3 pl-3 text-right">Terakhir aktif</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {filteredStudents.map((row) => (
                  <tr key={row.nim} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#011E60]">{row.nama}</div>
                      <div className="text-xs text-[#011E60]/50">{row.nim}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-[#6A7FC0]/15 text-[#011E60]">
                        {row.kelas}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#011E60]/60">
                      {row.caseTitle ?? 'Belum memulai'}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex-1 h-2 rounded-full bg-[#011E60]/10 overflow-hidden"
                          role="progressbar"
                          aria-valuenow={row.progressPercent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Progres ${row.nama}`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-500 ease-out ${
                              row.progressPercent === 100 ? 'bg-[#1E7A4C]' : 'bg-[#011E60]'
                            }`}
                            style={{ width: `${row.progressPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#011E60] w-10 text-right">
                          {row.progressPercent}%
                        </span>
                      </div>
                      <div className="text-xs text-[#011E60]/50 mt-1">
                        {row.stepsDone} dari {row.stepsTotal} langkah
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          row.stage === 'Selesai'
                            ? 'bg-emerald-50 text-[#1E7A4C]'
                            : row.stage === 'Belum memulai'
                            ? 'bg-[#F2F1EF] text-[#011E60]/55'
                            : 'bg-[#6A7FC0]/15 text-[#011E60]'
                        }`}
                      >
                        {row.stage}
                      </span>
                    </td>
                    <td className="py-3 px-3">{renderEvalBadge(row.evaluation)}</td>
                    <td className="py-3 px-3 text-right text-[#011E60] whitespace-nowrap">
                      {formatDuration(row.durationMinutes)}
                    </td>
                    <td
                      className="py-3 pl-3 text-right text-[#011E60]/55 whitespace-nowrap"
                      title={row.updatedAt ?? undefined}
                    >
                      {formatLastActive(row.lastActiveIso)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Arsip SPT */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#011E60]">Arsip SPT & BPE</h2>
        {filteredSubmissions.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#011E60]/50">
            Belum ada SPT yang tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
                  <th className="py-3 pr-4">Mahasiswa</th>
                  <th className="py-3 px-3">Jenis SPT</th>
                  <th className="py-3 px-3">Wajib pajak</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Penilaian</th>
                  <th className="py-3 px-3 text-right">Nominal</th>
                  <th className="py-3 pl-3 text-right">Nomor BPE</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {filteredSubmissions.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#011E60]">{item.nama}</div>
                      <div className="text-xs text-[#011E60]/50">
                        {item.nim} · {item.kelas}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-[#011E60]">{formatJenis(item.jenis)}</div>
                      <div className="text-xs text-[#011E60]/50">{item.masaPajak}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-[#011E60]">{item.wpNama}</div>
                      <div className="text-xs text-[#011E60]/50">{item.wpNpwp}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.status === 'DILAPORKAN'
                            ? 'bg-emerald-50 text-[#1E7A4C]'
                            : 'bg-[#6A7FC0]/15 text-[#011E60]'
                        }`}
                      >
                        {formatStatus(item.status)}
                      </span>
                    </td>
                    <td className="py-3 px-3">{renderEvalBadge(item.evaluation)}</td>
                    <td className="py-3 px-3 text-right font-semibold text-[#011E60]">
                      {item.kurangBayar !== 0 ? formatRupiah(item.kurangBayar) : 'Nihil'}
                    </td>
                    <td className="py-3 pl-3 text-right text-[#011E60]/60 font-mono text-xs whitespace-nowrap">
                      {item.bpeNomor ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
