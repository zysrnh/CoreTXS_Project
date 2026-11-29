import React from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Receipt,
} from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { NavPageId } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

interface DashboardPageProps {
  onNavigate: (page: NavPageId) => void;
  searchQuery: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, searchQuery }) => {
  const { sandbox, missionProgress } = useCoretax();

  if (!sandbox) return null;

  const totalDebit = sandbox.ledger.reduce((s, l) => s + l.debit, 0);
  const totalKredit = sandbox.ledger.reduce((s, l) => s + l.kredit, 0);
  const maxBar = Math.max(totalDebit, totalKredit, 1);

  const pendingBillCount = sandbox.billings.filter((b) => b.status === 'BELUM_BAYAR').length;
  const draftInvoiceCount = sandbox.invoices.filter((i) => i.status === 'DRAFT').length;
  const reportedSptCount = sandbox.spts.filter((s) => s.status === 'DILAPORKAN').length;

  const missionPct = Math.round((missionProgress.completedCount / 3) * 100);
  const ringCircumference = 2 * Math.PI * 46;
  const ringOffset = ringCircumference * (1 - missionPct / 100);

  // Build unified pipeline table rows (Reference Image 1 "Pipeline" table)
  const pipelineRows = [
    ...sandbox.spts.map((spt) => ({
      id: spt.id,
      nama: `SPT ${spt.jenis.replace(/_/g, ' ')} (${spt.masaPajak})`,
      modul: 'Pelaporan SPT',
      status:
        spt.status === 'DILAPORKAN'
          ? 'Dilaporkan'
          : spt.status === 'MENUNGGU_PEMBAYARAN'
          ? 'Menunggu Bayar'
          : 'Konsep SPT',
      tone:
        spt.status === 'DILAPORKAN'
          ? 'ok'
          : spt.status === 'MENUNGGU_PEMBAYARAN'
          ? 'warn'
          : 'info',
      nominal: spt.kurangBayar !== 0 ? formatRupiah(spt.kurangBayar) : 'Nihil',
      referensi: spt.bpeNomor ?? 'Draft',
      targetPage: 'spt' as NavPageId,
    })),
    ...sandbox.billings.slice(0, 3).map((b) => ({
      id: b.id,
      nama: `Billing ${b.kap}-${b.kjs} • ${b.uraianKap}`,
      modul: 'Pembayaran',
      status: b.status === 'LUNAS' ? 'Lunas' : 'Belum Bayar',
      tone: b.status === 'LUNAS' ? 'ok' : 'danger',
      nominal: formatRupiah(b.nominal),
      referensi: b.kodeBilling,
      targetPage: 'pembayaran' as NavPageId,
    })),
    ...sandbox.invoices.slice(0, 4).map((inv) => ({
      id: inv.id,
      nama: `${inv.direction === 'KELUARAN' ? 'PK' : 'PM'} • ${inv.lawanNama}`,
      modul: 'e-Faktur PPN',
      status: inv.status === 'APPROVED' ? 'Approved' : 'Draft',
      tone: inv.status === 'APPROVED' ? 'ok' : 'warn',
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
    <div className="space-y-5">
      {/* Row 1: 3 Top KPI Cards (Reference Image 1 Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Status & Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#142143]">Status Kewajiban & Jatuh Tempo</span>
            <CalendarClock className="w-4 h-4 text-[#1A5D94]" />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600" />
                <span className="text-xl font-extrabold text-[#142143]">{pendingBillCount}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Tagihan Aktif</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FFAF00]" />
                <span className="text-xl font-extrabold text-[#142143]">{draftInvoiceCount}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Draft Faktur</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span className="text-xl font-extrabold text-[#142143]">{reportedSptCount}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">SPT Dilaporkan</div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>PPh Masa: Setor 15 / Lapor 20</span>
            <span className="font-bold text-[#142143]">PPN: Akhir Bulan</span>
          </div>
        </div>

        {/* Card 2: Saldo Deposit Pajak */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#142143]">Saldo Deposit Pajak (411618-100)</span>
            <button
              type="button"
              onClick={() => onNavigate('pembayaran')}
              className="text-[11px] font-bold text-[#1A5D94] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              Top-Up <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#142143] tracking-tight">
              {formatRupiah(sandbox.depositBalance)}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Dapat langsung dipakai pemindahbukuan pelunasan SPT Kurang Bayar.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('pembayaran')}
              className="px-3.5 py-1.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white text-[11px] font-bold cursor-pointer"
            >
              Buat Kode Billing
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portal-ledger')}
              className="px-3.5 py-1.5 rounded-full bg-[#F4F5F7] hover:bg-slate-200 text-[#142143] text-[11px] font-bold cursor-pointer"
            >
              Buku Besar
            </button>
          </div>
        </div>

        {/* Card 3: Debit vs Kredit Bar Comparison (Reference Image 1 "Cost & Revenue") */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#142143]">Buku Besar: Debit vs Kredit</span>
            <button
              type="button"
              onClick={() => onNavigate('portal-ledger')}
              className="text-slate-400 hover:text-[#142143] cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3.5">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-[#142143]">{formatRupiah(totalDebit)}</span>
                <span className="text-[11px] text-slate-500">Debit (Kewajiban Pajak)</span>
              </div>
              <div className="h-2 rounded-full bg-[#F4F5F7] overflow-hidden">
                <div
                  className="h-full bg-[#FFAF00] rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((totalDebit / maxBar) * 100))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-[#142143]">{formatRupiah(totalKredit)}</span>
                <span className="text-[11px] text-slate-500">Kredit (Setoran & Deposit)</span>
              </div>
              <div className="h-2 rounded-full bg-[#F4F5F7] overflow-hidden">
                <div
                  className="h-full bg-[#1A5D94] rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((totalKredit / maxBar) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Pipeline Dokumen Perpajakan (Reference Image 1 Clean Row Table) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#142143]">Pipeline Dokumen Perpajakan Aktif</h2>
            <p className="text-xs text-slate-500">
              Ringkasan e-Faktur, SPT, dan Kode Billing pada studi kasus{' '}
              <strong className="text-[#142143]">{sandbox.caseTitle}</strong>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('efaktur-keluaran')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F5F7] hover:bg-slate-200 text-xs font-semibold text-[#142143] cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#1A5D94]" /> + e-Faktur
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ebupot-pph21')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F5F7] hover:bg-slate-200 text-xs font-semibold text-[#142143] cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5 text-[#1A5D94]" /> + e-Bupot
            </button>
            <button
              type="button"
              onClick={() => onNavigate('spt')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-xs font-semibold text-white cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Buat SPT
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <th className="py-2.5 px-3">Dokumen / Transaksi</th>
                <th className="py-2.5 px-3">Modul</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Referensi / Nomor</th>
                <th className="py-2.5 px-3 text-right">Nominal Pajak</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {pipelineRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Belum ada dokumen pada studi kasus ini. Mulai dengan membuat e-Faktur, e-Bupot, atau Deposit Pajak.
                  </td>
                </tr>
              ) : (
                pipelineRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#F4F5F7] transition-colors rounded-xl"
                  >
                    <td className="py-3 px-3 font-bold text-[#142143]">{row.nama}</td>
                    <td className="py-3 px-3 text-slate-500">{row.modul}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          row.tone === 'ok'
                            ? 'bg-emerald-50 text-emerald-700'
                            : row.tone === 'warn'
                            ? 'bg-amber-50 text-amber-800'
                            : row.tone === 'danger'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-sky-50 text-[#1A5D94]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            row.tone === 'ok'
                              ? 'bg-emerald-600'
                              : row.tone === 'warn'
                              ? 'bg-[#FFAF00]'
                              : row.tone === 'danger'
                              ? 'bg-red-600'
                              : 'bg-[#1A5D94]'
                          }`}
                        />
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{row.referensi}</td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#142143]">{row.nominal}</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigate(row.targetPage)}
                        className="text-[#1A5D94] hover:underline font-bold cursor-pointer"
                      >
                        Buka
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 3: Ring Progress Skenario + Log Aktivitas (Reference Image 1 Bottom Row) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-5">
          <div>
            <h3 className="text-sm font-extrabold text-[#142143]">Progres Skenario Praktikum</h3>
            <p className="text-xs text-slate-500 mt-1">
              Selesaikan 3 skenario inti Coretax untuk menguji seluruh alur PMK 81/2024.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-4 h-4 ${missionProgress.depositDone ? 'text-emerald-600' : 'text-slate-300'}`}
                />
                <span className={missionProgress.depositDone ? 'font-bold text-[#142143]' : 'text-slate-500'}>
                  Skenario 1: Deposit Pajak 411618-100
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-4 h-4 ${missionProgress.ppnFlowDone ? 'text-emerald-600' : 'text-slate-300'}`}
                />
                <span className={missionProgress.ppnFlowDone ? 'font-bold text-[#142143]' : 'text-slate-500'}>
                  Skenario 2: SPT Masa PPN + BPE
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-4 h-4 ${missionProgress.pph21FlowDone ? 'text-emerald-600' : 'text-slate-300'}`}
                />
                <span className={missionProgress.pph21FlowDone ? 'font-bold text-[#142143]' : 'text-slate-500'}>
                  Skenario 3: SPT PPh 21 / Tahunan OP
                </span>
              </div>
            </div>
          </div>

          <div className="relative w-28 h-28 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 110 110">
              <circle cx="55" cy="55" r="46" fill="none" stroke="#F4F5F7" strokeWidth="10" />
              <circle
                cx="55"
                cy="55"
                r="46"
                fill="none"
                stroke="#FFAF00"
                strokeWidth="10"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-[#142143]">{missionPct}%</span>
              <span className="text-[10px] font-semibold text-slate-400">
                {missionProgress.completedCount}/3 Misi
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold text-[#142143]">Aktivitas & Log Transaksi Terkini</h3>
            <CreditCard className="w-4 h-4 text-slate-400" />
          </div>
          <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
            {sandbox.activities.slice(0, 8).map((act) => (
              <div
                key={act.id}
                className="flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#142143]">{act.judul}</div>
                  <div className="text-[11px] text-slate-500 truncate">{act.detail}</div>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">{act.waktu}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
