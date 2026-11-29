import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { KAP_KJS_OPTIONS } from '../data/taxRules';
import { formatRupiah, formatThousands, parseDigits } from '../utils/taxCalculator';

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-[#011E60] text-white p-6 flex flex-col justify-between gap-6 shadow-[0_12px_32px_rgba(1,30,96,0.16)]">
          <div className="space-y-1">
            <div className="text-xs text-[#F2F1EF]/70">Saldo deposit (411618-100)</div>
            <div className="text-2xl font-bold">{formatRupiah(sandbox.depositBalance)}</div>
          </div>

          <div className="flex flex-wrap gap-2">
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
                className="flex-1 h-10 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                + Isi {formatRupiah(val)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleCreateBilling} className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="pay-kap" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                Kode akun pajak
              </label>
              <select
                id="pay-kap"
                value={selectedKapIdx}
                onChange={(e) => setSelectedKapIdx(Number(e.target.value))}
                className="input-field"
              >
                {KAP_KJS_OPTIONS.map((opt, idx) => (
                  <option key={`${opt.kap}-${opt.kjs}`} value={idx}>
                    {opt.kap}-{opt.kjs} - {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pay-masa" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                Masa pajak
              </label>
              <input
                id="pay-masa"
                type="text"
                value={masaPajak}
                onChange={(e) => setMasaPajak(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="pay-nominal" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                Nominal setoran
              </label>
              <input
                id="pay-nominal"
                type="text"
                inputMode="numeric"
                value={formatThousands(nominal)}
                onChange={(e) => setNominal(parseDigits(e.target.value))}
                required
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button type="submit" className="btn-primary w-full sm:w-auto">
              Buat billing
            </button>
          </div>
        </form>
      </div>

      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#011E60]">Daftar billing</h2>
        {sandbox.billings.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#011E60]/50">Belum ada kode billing.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                  <th className="py-3 pr-4">Kode billing</th>
                  <th className="py-3 px-3">KAP-KJS</th>
                  <th className="py-3 px-3">Jatuh tempo</th>
                  <th className="py-3 px-3 text-right">Nominal</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {sandbox.billings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#011E60] whitespace-nowrap">
                      {b.kodeBilling}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#011E60]">
                        {b.kap}-{b.kjs}
                      </div>
                      <div className="text-xs text-[#011E60]/50">{b.uraianKap}</div>
                    </td>
                    <td className="py-3 px-3 text-[#011E60]/60 whitespace-nowrap">{b.jatuhTempo}</td>
                    <td className="py-3 px-3 text-right font-semibold text-[#011E60]">
                      {formatRupiah(b.nominal)}
                    </td>
                    <td className="py-3 px-3">
                      {b.status === 'LUNAS' ? (
                        <div>
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#1E7A4C] text-xs font-medium">
                            Lunas
                          </span>
                          {b.ntpn && (
                            <div className="font-mono text-xs text-[#011E60]/50 mt-0.5">{b.ntpn}</div>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-red-50 text-[#B3261E] text-xs font-medium">
                          Belum bayar
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {b.status === 'BELUM_BAYAR' ? (
                        <button
                          type="button"
                          onClick={() => simulatePayBilling(b.id)}
                          className="btn-secondary"
                        >
                          Bayar
                        </button>
                      ) : (
                        <span className="text-xs text-[#011E60]/50">Selesai</span>
                      )}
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
