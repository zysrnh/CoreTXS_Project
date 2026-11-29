import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus, TaxpayerRoleMode } from '../types/coretax';
import { formatRupiah, formatThousands, parseDigits } from '../utils/taxCalculator';

interface OverviewData {
  summary: {
    totalStudents: number;
    activeSessions: number;
    reportedSpt: number;
    totalCases: number;
    averageProgress: number;
  };
  students: {
    nim: string;
    nama: string;
    kelas: string;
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
  }[];
  submissions: {
    id: number;
    nim: string;
    nama: string;
    caseTitle: string;
    wpNama: string;
    wpNpwp: string;
    jenis: string;
    masaPajak: string;
    status: string;
    kurangBayar: number;
    bpeNomor: string | null;
    tanggalLapor: string | null;
  }[];
  cases: {
    id: number;
    slug: string;
    judul: string;
    deskripsi: string;
    initialMode: TaxpayerRoleMode;
    initialDeposit: number;
    isActive: boolean;
    profile: {
      namaOp: string;
      namaBadan: string;
      ptkpStatus: PtkpStatus;
      isPkp: boolean;
    };
  }[];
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

export const DosenDashboardPage: React.FC = () => {
  const { refreshCases } = useCoretax();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">Mahasiswa terdaftar</div>
          <div className="text-2xl font-bold text-[#011E60]">{data?.summary.totalStudents ?? 0}</div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">Sesi aktif</div>
          <div className="text-2xl font-bold text-[#011E60]">{data?.summary.activeSessions ?? 0}</div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">SPT dilaporkan</div>
          <div className="text-2xl font-bold text-[#1E7A4C]">{data?.summary.reportedSpt ?? 0}</div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6A7FC0]">Rata-rata progres</div>
          <div className="text-2xl font-bold text-[#011E60]">{data?.summary.averageProgress ?? 0}%</div>
        </div>
        <div className="rounded-2xl bg-[#011E60] text-[#F2F1EF] p-5 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#F2F1EF]/70">
            <span className="w-2 h-2 rounded-full bg-[#F7B700]" />
            Studi kasus aktif
          </div>
          <div className="text-2xl font-bold">{data?.summary.totalCases ?? 0}</div>
        </div>
      </div>

      {/* Kelola Studi Kasus */}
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
                  <select
                    value={ptkpStatus}
                    onChange={(e) => setPtkpStatus(e.target.value as PtkpStatus)}
                    className="input-field bg-white"
                  >
                    {PTKP_LIST.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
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
                    Deposit awal (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatThousands(initialDeposit)}
                    onChange={(e) => setInitialDeposit(parseDigits(e.target.value))}
                    className="input-field bg-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-[#011E60] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPkp}
                    onChange={(e) => setIsPkp(e.target.checked)}
                    className="w-4 h-4 accent-[#011E60]"
                  />
                  PKP aktif
                </label>
                <select
                  aria-label="Mode awal"
                  value={initialMode}
                  onChange={(e) => setInitialMode(e.target.value as TaxpayerRoleMode)}
                  className="input-field bg-white max-w-[180px]"
                >
                  <option value="BADAN">WP Badan</option>
                  <option value="OP">WP Orang Pribadi</option>
                </select>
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
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Deposit</th>
                <th className="py-3 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-[#011E60]/8">
              {!data || data.cases.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[#011E60]/50">
                    Belum ada studi kasus.
                  </td>
                </tr>
              ) : (
                data.cases.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#011E60]">{c.judul}</div>
                      <div className="text-xs text-[#011E60]/60 line-clamp-1">{c.deskripsi}</div>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#011E60]/75">
                      <div>{c.profile.namaBadan}</div>
                      <div className="text-[#011E60]/50">
                        {c.profile.namaOp} ({c.profile.ptkpStatus})
                      </div>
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

      {/* Progres Mahasiswa */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#011E60]">Progres mahasiswa</h2>
          <button
            type="button"
            onClick={() => void fetchOverview()}
            disabled={loading}
            className="btn-secondary"
          >
            Muat ulang
          </button>
        </div>

        {error ? (
          <p role="alert" className="text-xs text-[#B3261E]">
            {error}
          </p>
        ) : !data || data.students.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#011E60]/50">Belum ada data mahasiswa.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
                  <th className="py-3 pr-4">Mahasiswa</th>
                  <th className="py-3 px-3">Studi kasus</th>
                  <th className="py-3 px-3 min-w-[180px]">Progres</th>
                  <th className="py-3 px-3">Tahap saat ini</th>
                  <th className="py-3 px-3 text-right">Waktu pengerjaan</th>
                  <th className="py-3 pl-3 text-right">Terakhir aktif</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {data.students.map((row) => (
                  <tr key={row.nim} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#011E60]">{row.nama}</div>
                      <div className="text-xs text-[#011E60]/50">{row.nim}</div>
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
        {!data || data.submissions.length === 0 ? (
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
                  <th className="py-3 px-3 text-right">Nominal</th>
                  <th className="py-3 pl-3 text-right">Nomor BPE</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {data.submissions.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#011E60]">{item.nama}</div>
                      <div className="text-xs text-[#011E60]/50">{item.nim}</div>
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
