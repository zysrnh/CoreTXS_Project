import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Plus, Wallet } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { KAP_KJS_OPTIONS } from '../data/taxRules';
import { formatRupiah } from '../utils/taxCalculator';

export const PaymentPage: React.FC = () => {
  const { sandbox, createManualBilling, simulatePayBilling } = useCoretax();

  const [selectedKapIdx, setSelectedKapIdx] = useState(0);
  const [masaPajak, setMasaPajak] = useState('11-2026');
  const [nominal, setNominal] = useState('10000000');

  if (!sandbox) return null;

  const selectedOption = KAP_KJS_OPTIONS[selectedKapIdx];

  const handleCreateBilling = (e: React.FormEvent) => {
    e.preventDefault();
    createManualBilling({
      kap: selectedOption.kap,
      kjs: selectedOption.kjs,
      uraianKap: selectedOption.label,
      masaPajak,
      nominal: Number(nominal) || 0,
      isDepositTopUp: selectedOption.kap === '411618',
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Deposit Quick Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[#142143] text-white rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFAF00]">
              <Wallet className="w-4 h-4" />
              DEPOSIT PAJAK (KAP 411618-100)
            </div>
            <div className="text-3xl font-extrabold mt-2">{formatRupiah(sandbox.depositBalance)}</div>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Setor saldo deposit pajak terlebih dahulu (mirip e-wallet pajak) agar pelunasan SPT Kurang Bayar
              dapat dilakukan instan lewat pemindahbukuan tanpa risiko telat setor.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap gap-2">
            {[5_000_000, 10_000_000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  const b = createManualBilling({
                    kap: '411618',
                    kjs: '100',
                    uraianKap: 'Deposit Pajak Umum (PER-10/PJ/2024)',
                    masaPajak: '11-2026',
                    nominal: val,
                    isDepositTopUp: true,
                  });
                  simulatePayBilling(b.id);
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#FFAF00] hover:bg-[#D99300] text-[#142143] text-xs font-extrabold cursor-pointer"
              >
                + Top-Up Instan {formatRupiah(val)}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Self-Service Billing Form */}
        <form
          onSubmit={handleCreateBilling}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 text-xs space-y-4"
        >
          <div>
            <h2 className="text-sm font-extrabold text-[#142143]">Layanan Mandiri Pembuatan Kode Billing (15 Digit)</h2>
            <p className="text-xs text-slate-500">
              Pilih KAP-KJS untuk membuat ID Billing mandiri atau top-up Deposit Pajak.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Kode Akun Pajak (KAP) & Jenis Setoran (KJS)</label>
              <select
                value={selectedKapIdx}
                onChange={(e) => setSelectedKapIdx(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143]"
              >
                {KAP_KJS_OPTIONS.map((opt, idx) => (
                  <option key={`${opt.kap}-${opt.kjs}`} value={idx}>
                    {opt.kap}-{opt.kjs} • {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Masa Pajak</label>
              <input
                type="text"
                value={masaPajak}
                onChange={(e) => setMasaPajak(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143]"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nominal Setoran (Rp)</label>
              <input
                type="number"
                min={10000}
                step={500000}
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-extrabold text-[#142143]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Generate Kode Billing 15 Digit
            </button>
          </div>
        </form>
      </div>

      {/* Active & Paid Billing List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
        <h3 className="text-sm font-extrabold text-[#142143] mb-3">Daftar Kode Billing & Tagihan Aktif</h3>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <th className="py-2.5 px-3">Kode Billing (15 Digit)</th>
              <th className="py-2.5 px-3">KAP - KJS & Jenis</th>
              <th className="py-2.5 px-3">Jatuh Tempo</th>
              <th className="py-2.5 px-3 text-right">Nominal</th>
              <th className="py-2.5 px-3">Status / NTPN</th>
              <th className="py-2.5 px-3 text-right">Aksi Pembayaran</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sandbox.billings.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Belum ada Kode Billing. Buat billing mandiri di atas atau ajukan SPT Kurang Bayar di menu Pelaporan SPT.
                </td>
              </tr>
            ) : (
              sandbox.billings.map((b) => (
                <tr key={b.id} className="hover:bg-[#F4F5F7]">
                  <td className="py-3 px-3 font-mono font-extrabold text-[#142143]">{b.kodeBilling}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-[#1A5D94]">
                      {b.kap}-{b.kjs}
                    </div>
                    <div className="text-[11px] text-slate-500">{b.uraianKap}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{b.jatuhTempo}</td>
                  <td className="py-3 px-3 text-right font-extrabold text-[#142143]">{formatRupiah(b.nominal)}</td>
                  <td className="py-3 px-3">
                    {b.status === 'LUNAS' ? (
                      <div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                          <CheckCircle2 className="w-3 h-3" /> LUNAS
                        </span>
                        <div className="font-mono text-[10px] text-slate-500 mt-0.5">{b.ntpn}</div>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 font-bold text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600" /> Belum Bayar
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {b.status === 'BELUM_BAYAR' ? (
                      <button
                        type="button"
                        onClick={() => simulatePayBilling(b.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFAF00] hover:bg-[#D99300] text-[#142143] font-extrabold text-[11px] cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Simulasikan Bayar Lunas
                      </button>
                    ) : (
                      <span className="text-slate-400 text-[11px] font-semibold">Masuk Buku Besar</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
