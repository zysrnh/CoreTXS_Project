import React, { useEffect, useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { formatRupiah } from '../utils/taxCalculator';

interface DosenDashboardPageProps {
  onOpenSimulator: () => void;
}

interface OverviewData {
  summary: {
    totalStudents: number;
    activeSessions: number;
    reportedSpt: number;
  };
  students: {
    nim: string;
    nama: string;
    kelas: string;
    caseTitle: string | null;
    depositBalance: number;
    missionCompleted: number;
    reportedSptCount: number;
    updatedAt: string | null;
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
}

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

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

export const DosenDashboardPage: React.FC<DosenDashboardPageProps> = ({ onOpenSimulator }) => {
  const { student, logoutStudent } = useCoretax();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/dosen/overview', {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error('Gagal memuat data.');
      }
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

  if (!student) return null;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-[1200px] mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold leading-tight text-navy">Monitoring kelas</h1>

          <div className="glass-tile !rounded-pill p-2 flex flex-wrap items-center gap-3">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-pill bg-navy text-paper text-[13px] font-semibold inline-flex items-center justify-center shrink-0"
            >
              {getInitial(student.nama)}
            </span>
            <div className="flex flex-wrap items-baseline gap-2 pr-1">
              <span className="text-[15px] font-medium text-navy">{student.nama}</span>
              <span className="text-[13px] text-[var(--text-muted)]">{student.nim}</span>
            </div>
            <button type="button" onClick={onOpenSimulator} className="btn-secondary">
              Buka simulator
            </button>
            <button type="button" onClick={logoutStudent} className="btn-secondary">
              Keluar
            </button>
          </div>
        </header>

        <section className="glass p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-tile p-[20px] space-y-2">
              <div className="text-[13px] text-[var(--text-muted)]">Mahasiswa</div>
              <div className="text-[18px] font-semibold text-navy">
                {data?.summary.totalStudents ?? 0}
              </div>
            </div>
            <div className="glass-tile p-[20px] space-y-2">
              <div className="text-[13px] text-[var(--text-muted)]">Sesi aktif</div>
              <div className="text-[18px] font-semibold text-navy">
                {data?.summary.activeSessions ?? 0}
              </div>
            </div>
            <div className="glass-tile p-[20px] space-y-2">
              <div className="text-[13px] text-[var(--text-muted)]">SPT dilaporkan</div>
              <div className="text-[18px] font-semibold text-navy">
                {data?.summary.reportedSpt ?? 0}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[18px] font-semibold text-navy">Progres mahasiswa</h2>
              <button
                type="button"
                onClick={() => void fetchOverview()}
                disabled={loading}
                className="btn-primary"
              >
                Muat ulang
              </button>
            </div>

            {error ? (
              <p role="alert" className="text-[13px] text-danger">
                {error}
              </p>
            ) : !data || data.students.length === 0 ? (
              <p className="py-6 text-center text-[15px] text-[var(--text-muted)]">
                Belum ada data mahasiswa.
              </p>
            ) : (
              <div className="glass-tile p-[20px] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                      <th className="py-3 pr-4">NIM</th>
                      <th className="py-3 px-3">Nama</th>
                      <th className="py-3 px-3">Studi kasus</th>
                      <th className="py-3 px-3 text-right">Deposit</th>
                      <th className="py-3 px-3 text-right">SPT</th>
                      <th className="py-3 pl-3 text-right">Pembaruan</th>
                    </tr>
                  </thead>
                  <tbody className="text-[15px]">
                    {data.students.map((row) => (
                      <tr key={row.nim} className="border-b border-[var(--line)] last:border-b-0">
                        <td className="py-3 pr-4 text-navy whitespace-nowrap">{row.nim}</td>
                        <td className="py-3 px-3 font-medium text-navy">{row.nama}</td>
                        <td className="py-3 px-3 text-[var(--text-muted)]">
                          {row.caseTitle ?? 'Belum memulai'}
                        </td>
                        <td className="py-3 px-3 text-right text-navy">
                          {formatRupiah(row.depositBalance)}
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-navy">
                          {row.reportedSptCount}
                        </td>
                        <td className="py-3 pl-3 text-right text-[var(--text-muted)] whitespace-nowrap">
                          {row.updatedAt ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-[18px] font-semibold text-navy">Arsip SPT</h2>
            {!data || data.submissions.length === 0 ? (
              <div className="glass-tile p-[20px]">
                <p className="py-4 text-center text-[15px] text-[var(--text-muted)]">
                  Belum ada SPT yang tercatat.
                </p>
              </div>
            ) : (
              <div className="glass-tile p-[20px] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                      <th className="py-3 pr-4">Mahasiswa</th>
                      <th className="py-3 px-3">Jenis SPT</th>
                      <th className="py-3 px-3">Wajib pajak</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Nominal</th>
                      <th className="py-3 pl-3 text-right">Nomor BPE</th>
                    </tr>
                  </thead>
                  <tbody className="text-[15px]">
                    {data.submissions.map((item) => (
                      <tr key={item.id} className="border-b border-[var(--line)] last:border-b-0">
                        <td className="py-3 pr-4">
                          <div className="font-medium text-navy">{item.nama}</div>
                          <div className="text-[13px] text-[var(--text-muted)]">{item.nim}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-navy">{formatJenis(item.jenis)}</div>
                          <div className="text-[13px] text-[var(--text-muted)]">{item.masaPajak}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-navy">{item.wpNama}</div>
                          <div className="text-[13px] text-[var(--text-muted)]">{item.wpNpwp}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={
                              item.status === 'DILAPORKAN'
                                ? 'text-success font-medium'
                                : 'text-navy font-medium'
                            }
                          >
                            {formatStatus(item.status)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-navy">
                          {item.kurangBayar !== 0 ? formatRupiah(item.kurangBayar) : 'Nihil'}
                        </td>
                        <td className="py-3 pl-3 text-right text-[var(--text-muted)] whitespace-nowrap">
                          {item.bpeNomor ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
