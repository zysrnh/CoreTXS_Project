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
  const { sandbox } = useCoretax();

  if (!sandbox) return null;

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
    <div className="glass p-6 md:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-tile p-[20px] flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[13px] text-[var(--text-muted)]">Saldo deposit</div>
            <div className="text-[18px] font-semibold text-navy">
              {formatRupiah(sandbox.depositBalance)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pembayaran')}
            className="btn-secondary w-full"
          >
            Kelola pembayaran
          </button>
        </div>

        <div className="glass-tile p-[20px] space-y-3">
          <div className="text-[13px] text-[var(--text-muted)]">Ringkasan status</div>
          <div className="divide-y divide-[var(--line)] text-[15px]">
            <div className="py-2 first:pt-0 flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Tagihan aktif</span>
              <span className="font-semibold text-navy">{pendingBillCount}</span>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Draft faktur</span>
              <span className="font-semibold text-navy">{draftInvoiceCount}</span>
            </div>
            <div className="py-2 last:pb-0 flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">SPT dilaporkan</span>
              <span className="font-semibold text-navy">{reportedSptCount}</span>
            </div>
          </div>
        </div>

        <div className="glass-tile p-[20px] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-[13px] text-[var(--text-muted)]">Buku besar</div>
            <div className="divide-y divide-[var(--line)] text-[15px]">
              <div className="py-2 first:pt-0 flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Debit</span>
                <span className="font-semibold text-navy">{formatRupiah(totalDebit)}</span>
              </div>
              <div className="py-2 last:pb-0 flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Kredit</span>
                <span className="font-semibold text-navy">{formatRupiah(totalKredit)}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portal-ledger')}
            className="btn-secondary w-full"
          >
            Lihat buku besar
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold text-navy">Dokumen aktif</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('efaktur-keluaran')}
              className="btn-secondary"
            >
              Buat faktur
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ebupot-pph21')}
              className="btn-secondary"
            >
              Buat bupot
            </button>
            <button type="button" onClick={() => onNavigate('spt')} className="btn-primary">
              Buat SPT
            </button>
          </div>
        </div>

        <div className="glass-tile p-[20px]">
          {pipelineRows.length === 0 ? (
            <div className="py-6 text-center space-y-4">
              <p className="text-[15px] text-[var(--text-muted)]">
                Belum ada dokumen yang sesuai.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('efaktur-keluaran')}
                className="btn-secondary"
              >
                Buat faktur
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                    <th className="py-3 pr-4">Dokumen</th>
                    <th className="py-3 px-3">Modul</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Referensi</th>
                    <th className="py-3 px-3 text-right">Nominal</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-[15px]">
                  {pipelineRows.map((row) => (
                    <tr key={row.id} className="border-b border-[var(--line)] last:border-b-0">
                      <td className="py-3 pr-4 font-medium text-navy">{row.nama}</td>
                      <td className="py-3 px-3 text-[var(--text-muted)]">{row.modul}</td>
                      <td className="py-3 px-3">
                        <span
                          className={
                            row.tone === 'done'
                              ? 'text-success font-medium'
                              : row.tone === 'danger'
                              ? 'text-danger font-medium'
                              : 'text-navy font-medium'
                          }
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[var(--text-muted)]">{row.referensi}</td>
                      <td className="py-3 px-3 text-right font-medium text-navy">{row.nominal}</td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate(row.targetPage)}
                          className="min-h-[44px] px-3 text-navy font-medium underline-offset-4 hover:underline rounded-pill focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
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
      </div>

      {sandbox.activities.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-[18px] font-semibold text-navy">Aktivitas terbaru</h2>
          <div className="glass-tile p-[20px]">
            <div className="divide-y divide-[var(--line)]">
              {sandbox.activities.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-baseline justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[15px] font-medium text-navy">{act.judul}</div>
                    <div className="text-[13px] text-[var(--text-muted)]">{act.detail}</div>
                  </div>
                  <span className="text-[13px] text-[var(--text-muted)] shrink-0">{act.waktu}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
