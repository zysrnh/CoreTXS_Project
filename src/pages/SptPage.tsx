import React, { useState } from 'react';
import { CheckCircle2, CreditCard, FileCheck2, Printer, ShieldCheck, Wallet } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { NavPageId, SptKind, SptReturn } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

interface SptPageProps {
  onRequestPassphrase: (title: string, desc: string, onVerified: () => void) => void;
  onOpenBpe: (spt: SptReturn) => void;
  onNavigate: (page: NavPageId) => void;
}

export const SptPage: React.FC<SptPageProps> = ({
  onRequestPassphrase,
  onOpenBpe,
  onNavigate,
}) => {
  const { sandbox, createSptDraft, submitSptReturn } = useCoretax();
  const [jenis, setJenis] = useState<SptKind>('PPN_MASA');
  const [masaPajak, setMasaPajak] = useState('11-2026');
  const [annualNeto, setAnnualNeto] = useState('750000000');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!sandbox) return null;

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    createSptDraft(jenis, masaPajak, Number(annualNeto) || 750_000_000);
    setFeedback({
      ok: true,
      text: 'Konsep SPT berhasil dibuat dari data Prepopulated e-Faktur / e-Bupot!',
    });
  };

  const handleSubmitWithMethod = (spt: SptReturn, method: 'BILLING' | 'DEPOSIT') => {
    const labelMethod =
      spt.kurangBayar <= 0
        ? 'Pengesahan SPT Nihil / Lebih Bayar'
        : method === 'DEPOSIT'
        ? `Bayar & Lapor via Deposit Pajak (${formatRupiah(spt.kurangBayar)})`
        : `Terbitkan Kode Billing Otomatis (${formatRupiah(spt.kurangBayar)})`;

    onRequestPassphrase(
      labelMethod,
      `Tanda tangani SPT ${spt.jenis.replace(/_/g, ' ')} Masa ${spt.masaPajak} menggunakan Kode Otorisasi DJP.`,
      () => {
        const res = submitSptReturn(spt.id, method);
        setFeedback({ ok: res.ok, text: res.message });
        if (res.ok && res.spt && res.spt.status === 'DILAPORKAN') {
          onOpenBpe(res.spt);
        }
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Auto-Drafting SPT Card */}
      <form onSubmit={handleCreateDraft} className="bg-white rounded-2xl border border-slate-200 p-6 text-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-extrabold text-[#142143]">Buat Konsep SPT (Auto-Drafting Prepopulated)</h2>
            <p className="text-xs text-slate-500">
              Sistem otomatis menarik data e-Faktur Approved & e-Bupot Terbit ke dalam Konsep SPT.
            </p>
          </div>
          <div className="text-[11px] font-bold bg-[#F4F5F7] text-[#142143] px-3 py-1.5 rounded-full">
            Saldo Deposit: {formatRupiah(sandbox.depositBalance)}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Jenis SPT</label>
            <select
              value={jenis}
              onChange={(e) => setJenis(e.target.value as SptKind)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143]"
            >
              <option value="PPN_MASA">SPT Masa PPN (Jatuh Tempo Akhir Bulan Berikutnya)</option>
              <option value="PPH21_MASA">SPT Masa PPh Pasal 21/26 (Setor 15 / Lapor 20)</option>
              <option value="PPH_TAHUNAN_OP">SPT Tahunan PPh Orang Pribadi (UU HPP)</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Masa / Tahun Pajak</label>
            <input
              type="text"
              value={jenis === 'PPH_TAHUNAN_OP' ? 'Tahunan-2026' : masaPajak}
              onChange={(e) => setMasaPajak(e.target.value)}
              disabled={jenis === 'PPH_TAHUNAN_OP'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143]"
            />
          </div>
          {jenis === 'PPH_TAHUNAN_OP' ? (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Penghasilan Neto Setahun (PTKP: {sandbox.profile.ptkpStatus})
              </label>
              <input
                type="number"
                step={5000000}
                value={annualNeto}
                onChange={(e) => setAnnualNeto(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-extrabold text-[#142143]"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 px-5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4" /> Tarik Data & Buat Konsep SPT
              </button>
            </div>
          )}
        </div>

        {jenis === 'PPH_TAHUNAN_OP' && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="py-2.5 px-6 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" /> Hitung SPT Tahunan OP & Buat Konsep
            </button>
          </div>
        )}

        {feedback && (
          <div
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </form>

      {/* SPT Lifecycle List */}
      <div className="space-y-3">
        {sandbox.spts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
            Belum ada Konsep SPT. Pilih jenis SPT di atas lalu klik "Tarik Data & Buat Konsep SPT".
          </div>
        ) : (
          sandbox.spts.map((spt) => (
            <div
              key={spt.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-[#142143]">
                    SPT {spt.jenis.replace(/_/g, ' ')} — Masa {spt.masaPajak}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      spt.status === 'DILAPORKAN'
                        ? 'bg-emerald-50 text-emerald-700'
                        : spt.status === 'MENUNGGU_PEMBAYARAN'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-sky-50 text-[#1A5D94]'
                    }`}
                  >
                    {spt.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {spt.jenis === 'PPN_MASA' && (
                  <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                    <span>
                      Pajak Keluaran: <strong className="text-[#142143]">{formatRupiah(spt.pajakKeluaran ?? 0)}</strong>
                    </span>
                    <span>
                      Pajak Masukan Dikreditkan:{' '}
                      <strong className="text-[#1A5D94]">{formatRupiah(spt.pajakMasukan ?? 0)}</strong>
                    </span>
                  </div>
                )}

                {spt.jenis === 'PPH_TAHUNAN_OP' && (
                  <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                    <span>Neto: <strong>{formatRupiah(spt.penghasilanNeto ?? 0)}</strong></span>
                    <span>PTKP: <strong>{formatRupiah(spt.ptkpNominal ?? 0)}</strong></span>
                    <span>PKP: <strong>{formatRupiah(spt.pkpNominal ?? 0)}</strong></span>
                    <span>Kredit Bupot: <strong className="text-[#1A5D94]">{formatRupiah(spt.kreditPajak ?? 0)}</strong></span>
                  </div>
                )}

                <div className="text-xs font-extrabold">
                  {spt.kurangBayar > 0 ? (
                    <span className="text-red-700">Kurang Bayar: {formatRupiah(spt.kurangBayar)}</span>
                  ) : spt.kurangBayar < 0 ? (
                    <span className="text-emerald-700">
                      Lebih Bayar (Kompensasi): {formatRupiah(Math.abs(spt.kurangBayar))}
                    </span>
                  ) : (
                    <span className="text-slate-600">Status Nihil (Rp0)</span>
                  )}
                  {spt.bpeNomor && (
                    <span className="ml-3 font-mono text-[#1A5D94]">• {spt.bpeNomor}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {spt.status === 'KONSEP' && spt.kurangBayar <= 0 && (
                  <button
                    type="button"
                    onClick={() => handleSubmitWithMethod(spt, 'BILLING')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white text-xs font-bold cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Sign & Lapor SPT
                  </button>
                )}

                {spt.status === 'KONSEP' && spt.kurangBayar > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSubmitWithMethod(spt, 'DEPOSIT')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFAF00] hover:bg-[#D99300] text-[#142143] text-xs font-extrabold cursor-pointer"
                    >
                      <Wallet className="w-3.5 h-3.5" /> Lunasi via Deposit Pajak
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmitWithMethod(spt, 'BILLING')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white text-xs font-bold cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Buat Kode Billing
                    </button>
                  </>
                )}

                {spt.status === 'MENUNGGU_PEMBAYARAN' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('pembayaran')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A5D94] hover:bg-[#144975] text-white text-xs font-bold cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Bayar Billing Sekarang
                  </button>
                )}

                {spt.status === 'DILAPORKAN' && (
                  <button
                    type="button"
                    onClick={() => onOpenBpe(spt)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Lihat & Cetak BPE
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {sandbox.spts.some((s) => s.status === 'DILAPORKAN') && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Seluruh SPT berstatus Dilaporkan otomatis tercatat pada Buku Besar Wajib Pajak & BPE memuat NIM praktikan.
        </div>
      )}
    </div>
  );
};
