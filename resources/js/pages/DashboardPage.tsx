import React from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { NavPageId, SptKind } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

interface DashboardPageProps {
  onNavigate: (page: NavPageId) => void;
  searchQuery: string;
}

const formatSptKind = (jenis: SptKind): string => {
  if (jenis === 'PPN_MASA') return 'SPT Masa PPN';
  if (jenis === 'PPH21_MASA') return 'SPT Masa PPh 21';
  return 'SPT Tahunan OP';
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, searchQuery }) => {
  const { student, sandbox } = useCoretax();

  if (!student || !sandbox) return null;

  const totalDebit = sandbox.ledger.reduce((s, l) => s + l.debit, 0);
  const totalKredit = sandbox.ledger.reduce((s, l) => s + l.kredit, 0);
  const pendingBillCount = sandbox.billings.filter((b) => b.status === 'BELUM_BAYAR').length;
  const draftInvoiceCount = sandbox.invoices.filter((i) => i.status === 'DRAFT').length;
  const reportedSptCount = sandbox.spts.filter((s) => s.status === 'DILAPORKAN').length;

  const pipelineRows = [
    ...sandbox.spts.map((spt) => ({
      id: spt.id,
      nama: `${formatSptKind(spt.jenis)} (${spt.masaPajak})`,
      modul: 'Pelaporan SPT',
      status:
        spt.status === 'DILAPORKAN'
          ? 'Dilaporkan'
          : spt.status === 'MENUNGGU_PEMBAYARAN'
          ? 'Menunggu bayar'
          : 'Konsep',
      tone: spt.status === 'DILAPORKAN' ? 'done' : 'active',
      nominal: spt.kurangBayar !== 0 ? formatRupiah(spt.kurangBayar) : 'Nihil',
      referensi: spt.bpeNomor ?? 'Draft',
      targetPage: 'spt' as NavPageId,
    })),
    ...sandbox.billings.slice(0, 3).map((b) => ({
      id: b.id,
      nama: `Billing ${b.kap}-${b.kjs}`,
      modul: 'Pembayaran',
      status: b.status === 'LUNAS' ? 'Lunas' : 'Belum bayar',
      tone: b.status === 'LUNAS' ? 'done' : 'danger',
      nominal: formatRupiah(b.nominal),
      referensi: b.kodeBilling,
      targetPage: 'pembayaran' as NavPageId,
    })),
    ...sandbox.invoices.slice(0, 4).map((inv) => ({
      id: inv.id,
      nama: `${inv.direction === 'KELUARAN' ? 'Faktur keluaran' : 'Pajak masukan'} - ${inv.lawanNama}`,
      modul: 'e-Faktur',
      status: inv.status === 'APPROVED' ? 'Disetujui' : 'Draft',
      tone: inv.status === 'APPROVED' ? 'done' : 'active',
      nominal: formatRupiah(inv.ppnNominal),
      referensi: inv.nomorFaktur,
      targetPage: (inv.direction === 'KELUARAN' ? 'efaktur-keluaran' : 'efaktur-masukan') as NavPageId,
    })),
  ].filter(
    (row) =>
      !searchQuery.trim() ||
      row.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.referensi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.modul.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="card-surface p-5 space-y-2">
          <div className="text-xs font-semibold text-[#6A7FC0]">Profil pengguna</div>
          <div className="text-base font-bold text-[#011E60] truncate">{student.nama}</div>
          <div className="text-xs text-[#011E60]/60">
            {student.nim} • {student.kelas}
          </div>
          <div className="pt-2 border-t border-[#011E60]/10 text-xs text-[#011E60]/65 truncate">
            WP aktif:{' '}
            <span className="font-semibold text-[#011E60]">
              {sandbox.activeRole === 'BADAN' ? sandbox.profile.namaBadan : sandbox.profile.namaOp}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#011E60] text-[#F2F1EF] p-5 flex flex-col justify-between gap-3 shadow-[0_10px_24px_rgba(1,30,96,0.16)]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#F2F1EF]/70">
              <span className="w-2 h-2 rounded-full bg-[#F7B700]" />
              Saldo deposit
            </div>
            <div className="text-xl font-bold mt-1">{formatRupiah(sandbox.depositBalance)}</div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pembayaran')}
            className="h-9 px-3 rounded-lg bg-[#F2F1EF] hover:bg-white text-[#011E60] text-xs font-semibold text-center transition-colors cursor-pointer"
          >
            Kelola pembayaran
          </button>
        </div>

        <div className="card-surface p-5 space-y-2.5">
          <div className="text-xs font-semibold text-[#6A7FC0]">Ringkasan status</div>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#011E60]/65">Tagihan aktif</span>
              <span className="font-semibold text-[#011E60]">{pendingBillCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#011E60]/65">Draft faktur</span>
              <span className="font-semibold text-[#011E60]">{draftInvoiceCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#011E60]/65">SPT dilaporkan</span>
              <span className="font-semibold text-[#1E7A4C]">{reportedSptCount}</span>
            </div>
          </div>
        </div>

        <div className="card-surface p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#6A7FC0]">Buku besar</div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-[#011E60]/65">Debit</span>
                <span className="font-semibold text-[#011E60]">{formatRupiah(totalDebit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#011E60]/65">Kredit</span>
                <span className="font-semibold text-[#1E7A4C]">{formatRupiah(totalKredit)}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portal-ledger')}
            className="text-xs font-semibold text-[#6A7FC0] hover:text-[#011E60] hover:underline text-left cursor-pointer"
          >
            Lihat buku besar
          </button>
        </div>
      </div>

      {/* Dokumen Aktif */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#011E60]">Dokumen aktif</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => onNavigate('efaktur-keluaran')} className="btn-secondary">
              Buat faktur
            </button>
            <button type="button" onClick={() => onNavigate('ebupot-pph21')} className="btn-secondary">
              Buat bupot
            </button>
            <button type="button" onClick={() => onNavigate('spt')} className="btn-primary">
              Buat SPT
            </button>
          </div>
        </div>

        {pipelineRows.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-[#011E60]/55">Belum ada dokumen yang sesuai.</p>
            <button type="button" onClick={() => onNavigate('efaktur-keluaran')} className="btn-secondary">
              Buat faktur
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
                  <th className="py-3 pr-4">Dokumen</th>
                  <th className="py-3 px-3">Modul</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Referensi</th>
                  <th className="py-3 px-3 text-right">Nominal</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {pipelineRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4 font-medium text-[#011E60]">{row.nama}</td>
                    <td className="py-3 px-3 text-[#011E60]/65">{row.modul}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          row.tone === 'done'
                            ? 'bg-emerald-50 text-[#1E7A4C]'
                            : row.tone === 'danger'
                            ? 'bg-red-50 text-[#B3261E]'
                            : 'bg-[#6A7FC0]/15 text-[#011E60]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#011E60]/65 font-mono text-xs">{row.referensi}</td>
                    <td className="py-3 px-3 text-right font-semibold text-[#011E60]">{row.nominal}</td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigate(row.targetPage)}
                        className="text-sm font-semibold text-[#6A7FC0] hover:text-[#011E60] hover:underline cursor-pointer"
                      >
                        Buka
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Aktivitas Terbaru */}
      {sandbox.activities.length > 0 && (
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#011E60]">Aktivitas terbaru</h2>
          <div className="divide-y divide-[#011E60]/8">
            {sandbox.activities.slice(0, 6).map((act) => (
              <div
                key={act.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-baseline justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#011E60]">{act.judul}</div>
                  <div className="text-xs text-[#011E60]/60">{act.detail}</div>
                </div>
                <span className="text-xs text-[#011E60]/45 shrink-0">{act.waktu}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
