import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { NavPageId, SptKind, SptReturn } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

interface SptPageProps {
  onRequestPassphrase: (title: string, desc: string, onVerified: () => void) => void;
  onOpenBpe: (spt: SptReturn) => void;
  onNavigate: (page: NavPageId) => void;
}

const formatSptKind = (jenis: SptKind): string => {
  if (jenis === 'PPN_MASA') return 'SPT Masa PPN';
  if (jenis === 'PPH21_MASA') return 'SPT Masa PPh 21';
  return 'SPT Tahunan OP';
};

const formatSptStatus = (status: SptReturn['status']): string => {
  if (status === 'DILAPORKAN') return 'Dilaporkan';
  if (status === 'MENUNGGU_PEMBAYARAN') return 'Menunggu bayar';
  return 'Konsep';
};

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
    setFeedback({ ok: true, text: 'Konsep SPT dibuat.' });
  };

  const handleSubmitWithMethod = (spt: SptReturn, method: 'BILLING' | 'DEPOSIT') => {
    const title =
      spt.kurangBayar <= 0
        ? 'Lapor SPT'
        : method === 'DEPOSIT'
        ? 'Bayar via deposit'
        : 'Buat kode billing';

    onRequestPassphrase(
      title,
      `${formatSptKind(spt.jenis)} masa ${spt.masaPajak}`,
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
    <div className="space-y-6">
      <form onSubmit={handleCreateDraft} className="glass p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="spt-jenis" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Jenis SPT
            </label>
            <select
              id="spt-jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value as SptKind)}
              className="input-field"
            >
              <option value="PPN_MASA">SPT Masa PPN</option>
              <option value="PPH21_MASA">SPT Masa PPh 21</option>
              <option value="PPH_TAHUNAN_OP">SPT Tahunan OP</option>
            </select>
          </div>

          <div>
            <label htmlFor="spt-masa" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Masa pajak
            </label>
            <input
              id="spt-masa"
              type="text"
              value={jenis === 'PPH_TAHUNAN_OP' ? 'Tahunan-2026' : masaPajak}
              onChange={(e) => setMasaPajak(e.target.value)}
              disabled={jenis === 'PPH_TAHUNAN_OP'}
              className="input-field"
            />
          </div>

          {jenis === 'PPH_TAHUNAN_OP' ? (
            <div>
              <label htmlFor="spt-neto" className="block text-[13px] text-[var(--text-muted)] mb-2">
                Penghasilan neto setahun ({sandbox.profile.ptkpStatus})
              </label>
              <input
                id="spt-neto"
                type="number"
                step={5000000}
                value={annualNeto}
                onChange={(e) => setAnnualNeto(e.target.value)}
                className="input-field"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <button type="submit" className="btn-primary w-full">
                Buat konsep
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--line)]">
          <div className="text-[15px] text-navy">
            Saldo deposit: <span className="font-semibold">{formatRupiah(sandbox.depositBalance)}</span>
          </div>

          {jenis === 'PPH_TAHUNAN_OP' && (
            <button type="submit" className="btn-primary w-full sm:w-auto px-6">
              Buat konsep
            </button>
          )}
        </div>

        {feedback && (
          <p
            role={feedback.ok ? 'status' : 'alert'}
            className={`text-[13px] ${feedback.ok ? 'text-success' : 'text-danger'}`}
          >
            {feedback.text}
          </p>
        )}
      </form>

      <div className="space-y-3">
        <h2 className="text-[20px] font-semibold text-navy">Daftar SPT</h2>
        <div className="glass p-6 md:p-8">
          {sandbox.spts.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-[var(--text-muted)]">
              Belum ada konsep SPT.
            </p>
          ) : (
            <div className="divide-y divide-[var(--line)]">
              {sandbox.spts.map((spt) => (
                <div
                  key={spt.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3 text-[15px]">
                      <span className="font-semibold text-navy">
                        {formatSptKind(spt.jenis)} ({spt.masaPajak})
                      </span>
                      <span
                        className={
                          spt.status === 'DILAPORKAN'
                            ? 'text-success font-medium'
                            : 'text-navy font-medium'
                        }
                      >
                        {formatSptStatus(spt.status)}
                      </span>
                    </div>

                    {spt.jenis === 'PPN_MASA' && (
                      <div className="text-[13px] text-[var(--text-muted)] flex flex-wrap gap-4">
                        <span>Keluaran: {formatRupiah(spt.pajakKeluaran ?? 0)}</span>
                        <span>Masukan: {formatRupiah(spt.pajakMasukan ?? 0)}</span>
                      </div>
                    )}

                    {spt.jenis === 'PPH_TAHUNAN_OP' && (
                      <div className="text-[13px] text-[var(--text-muted)] flex flex-wrap gap-4">
                        <span>Neto: {formatRupiah(spt.penghasilanNeto ?? 0)}</span>
                        <span>PTKP: {formatRupiah(spt.ptkpNominal ?? 0)}</span>
                        <span>PKP: {formatRupiah(spt.pkpNominal ?? 0)}</span>
                        <span>Kredit: {formatRupiah(spt.kreditPajak ?? 0)}</span>
                      </div>
                    )}

                    <div className="text-[15px] font-medium">
                      {spt.kurangBayar > 0 ? (
                        <span className="text-danger">
                          Kurang bayar {formatRupiah(spt.kurangBayar)}
                        </span>
                      ) : spt.kurangBayar < 0 ? (
                        <span className="text-success">
                          Lebih bayar {formatRupiah(Math.abs(spt.kurangBayar))}
                        </span>
                      ) : (
                        <span className="text-navy">Nihil</span>
                      )}
                      {spt.bpeNomor && (
                        <span className="ml-3 text-[13px] text-[var(--text-muted)]">
                          {spt.bpeNomor}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {spt.status === 'KONSEP' && spt.kurangBayar <= 0 && (
                      <button
                        type="button"
                        onClick={() => handleSubmitWithMethod(spt, 'BILLING')}
                        className="btn-secondary"
                      >
                        Lapor
                      </button>
                    )}

                    {spt.status === 'KONSEP' && spt.kurangBayar > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSubmitWithMethod(spt, 'DEPOSIT')}
                          className="btn-secondary"
                        >
                          Bayar deposit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitWithMethod(spt, 'BILLING')}
                          className="btn-secondary"
                        >
                          Buat billing
                        </button>
                      </>
                    )}

                    {spt.status === 'MENUNGGU_PEMBAYARAN' && (
                      <button
                        type="button"
                        onClick={() => onNavigate('pembayaran')}
                        className="btn-secondary"
                      >
                        Bayar
                      </button>
                    )}

                    {spt.status === 'DILAPORKAN' && (
                      <button
                        type="button"
                        onClick={() => onOpenBpe(spt)}
                        className="btn-secondary"
                      >
                        Cetak BPE
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
