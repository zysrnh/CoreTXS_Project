import React, { useState } from 'react';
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="text-[15px] text-[var(--text-muted)]">Saldo deposit (411618-100)</div>
            <div className="text-[20px] font-semibold text-navy">
              {formatRupiah(sandbox.depositBalance)}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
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
                className="btn-secondary flex-1"
              >
                Isi {formatRupiah(val)}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleCreateBilling} className="lg:col-span-7 glass p-6 md:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="pay-kap" className="block text-[13px] text-[var(--text-muted)] mb-2">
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
              <label htmlFor="pay-masa" className="block text-[13px] text-[var(--text-muted)] mb-2">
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
              <label htmlFor="pay-nominal" className="block text-[13px] text-[var(--text-muted)] mb-2">
                Nominal setoran
              </label>
              <input
                id="pay-nominal"
                type="number"
                min={10000}
                step={500000}
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                required
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-primary w-full sm:w-auto px-6">
              Buat billing
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        <h2 className="text-[20px] font-semibold text-navy">Daftar billing</h2>
        <div className="glass p-6 md:p-8">
          {sandbox.billings.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-[var(--text-muted)]">
              Belum ada kode billing.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                    <th className="py-3 pr-4">Kode billing</th>
                    <th className="py-3 px-3">KAP-KJS</th>
                    <th className="py-3 px-3">Jatuh tempo</th>
                    <th className="py-3 px-3 text-right">Nominal</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-[15px]">
                  {sandbox.billings.map((b) => (
                    <tr key={b.id} className="border-b border-[var(--line)] last:border-b-0">
                      <td className="py-3 pr-4 font-medium text-navy whitespace-nowrap">
                        {b.kodeBilling}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-navy">
                          {b.kap}-{b.kjs}
                        </div>
                        <div className="text-[13px] text-[var(--text-muted)]">{b.uraianKap}</div>
                      </td>
                      <td className="py-3 px-3 text-[var(--text-muted)] whitespace-nowrap">
                        {b.jatuhTempo}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-navy">
                        {formatRupiah(b.nominal)}
                      </td>
                      <td className="py-3 px-3">
                        {b.status === 'LUNAS' ? (
                          <div>
                            <div className="text-success font-medium">Lunas</div>
                            {b.ntpn && (
                              <div className="text-[13px] text-[var(--text-muted)]">{b.ntpn}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-danger font-medium">Belum bayar</span>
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
                          <span className="text-[13px] text-[var(--text-muted)]">Selesai</span>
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
    </div>
  );
};
