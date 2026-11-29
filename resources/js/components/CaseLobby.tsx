import React, { useEffect, useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus, TaxpayerRoleMode } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

const PTKP_LIST: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

interface CaseLobbyProps {
  onOpenDosenView?: () => void;
}

export const CaseLobby: React.FC<CaseLobbyProps> = ({ onOpenDosenView }) => {
  const { student, cases, logoutStudent, startPresetCase, startCustomCase } = useCoretax();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(cases[0]?.id ?? '');

  useEffect(() => {
    if (!cases.some((c) => c.id === selectedPresetId) && cases[0]) {
      setSelectedPresetId(cases[0].id);
    }
  }, [cases, selectedPresetId]);

  const [judul, setJudul] = useState('Studi kasus perpajakan');
  const [namaOp, setNamaOp] = useState('Rizky Pratama');
  const [npwpOp16, setNpwpOp16] = useState('3273011508950002');
  const [ptkpStatus, setPtkpStatus] = useState<PtkpStatus>('K/1');
  const [namaBadan, setNamaBadan] = useState('PT Maju Bersama Sejahtera');
  const [npwpBadan16, setNpwpBadan16] = useState('0192837465012000');
  const [isPkp, setIsPkp] = useState(true);
  const [initialDeposit, setInitialDeposit] = useState('5000000');
  const [initialMode, setInitialMode] = useState<TaxpayerRoleMode>('BADAN');

  if (!student) return null;

  const selectedPreset = cases.find((p) => p.id === selectedPresetId) ?? cases[0];

  const handleStartCustom = (e: React.FormEvent) => {
    e.preventDefault();
    startCustomCase({
      judul,
      namaOp,
      npwpOp16,
      ptkpStatus,
      namaBadan,
      npwpBadan16,
      isPkp,
      initialDeposit: Number(initialDeposit) || 0,
      initialMode,
    });
  };

  return (
    <div className="min-h-screen bg-bg px-4 py-6 md:px-6 md:py-8">
      <div className="max-w-[1100px] mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[28px] font-bold leading-tight text-navy">Studi kasus</h1>

          <div className="glass px-4 py-2 flex flex-wrap items-center gap-4">
            <span className="text-[15px] text-navy">
              {student.nama} ({student.nim})
            </span>
            {onOpenDosenView && (
              <button type="button" onClick={onOpenDosenView} className="btn-secondary">
                Monitoring
              </button>
            )}
            <button type="button" onClick={logoutStudent} className="btn-secondary">
              Keluar
            </button>
          </div>
        </header>

        <section className="glass p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-[var(--line)] pb-4">
            <button
              type="button"
              onClick={() => setActiveTab('preset')}
              className={`min-h-[44px] px-4 rounded-sm text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                activeTab === 'preset'
                  ? 'bg-paper text-navy font-semibold border-b-2 border-accent'
                  : 'text-[var(--text-muted)] font-normal'
              }`}
            >
              Preset
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className={`min-h-[44px] px-4 rounded-sm text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                activeTab === 'custom'
                  ? 'bg-paper text-navy font-semibold border-b-2 border-accent'
                  : 'text-[var(--text-muted)] font-normal'
              }`}
            >
              Custom
            </button>
          </div>

          {activeTab === 'preset' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cases.map((preset) => {
                  const selected = preset.id === selectedPreset?.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`text-left p-4 rounded-sm bg-paper border transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer flex flex-col justify-between gap-4 ${
                        selected ? 'border-navy' : 'border-[var(--line)]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="text-[15px] font-semibold text-navy">{preset.judul}</div>
                        <div className="text-[13px] text-[var(--text-muted)] max-w-[70ch]">
                          {preset.deskripsi}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--line)] space-y-2 text-[13px]">
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">WP OP</span>
                          <span className="text-navy font-medium text-right">{preset.profile.namaOp}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">WP Badan</span>
                          <span className="text-navy font-medium text-right">{preset.profile.namaBadan}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Status</span>
                          <span className="text-navy font-medium text-right">
                            {preset.profile.ptkpStatus}, {preset.profile.isPkp ? 'PKP' : 'Non-PKP'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Deposit</span>
                          <span className="text-navy font-medium text-right">
                            {formatRupiah(preset.initialDeposit)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => selectedPreset && startPresetCase(selectedPreset)}
                  className="btn-primary w-full sm:w-auto px-6"
                >
                  Mulai
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStartCustom} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="case-title" className="block text-[13px] text-[var(--text-muted)] mb-2">
                      Judul studi kasus
                    </label>
                    <input
                      id="case-title"
                      type="text"
                      value={judul}
                      onChange={(e) => setJudul(e.target.value)}
                      required
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="case-op-name" className="block text-[13px] text-[var(--text-muted)] mb-2">
                      Nama WP orang pribadi
                    </label>
                    <input
                      id="case-op-name"
                      type="text"
                      value={namaOp}
                      onChange={(e) => setNamaOp(e.target.value)}
                      required
                      className="input-field"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="case-op-npwp" className="block text-[13px] text-[var(--text-muted)] mb-2">
                        NPWP 16 digit OP
                      </label>
                      <input
                        id="case-op-npwp"
                        type="text"
                        value={npwpOp16}
                        onChange={(e) => setNpwpOp16(e.target.value)}
                        maxLength={16}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="case-ptkp" className="block text-[13px] text-[var(--text-muted)] mb-2">
                        Status PTKP
                      </label>
                      <select
                        id="case-ptkp"
                        value={ptkpStatus}
                        onChange={(e) => setPtkpStatus(e.target.value as PtkpStatus)}
                        className="input-field"
                      >
                        {PTKP_LIST.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="case-badan-name" className="block text-[13px] text-[var(--text-muted)] mb-2">
                      Nama perusahaan
                    </label>
                    <input
                      id="case-badan-name"
                      type="text"
                      value={namaBadan}
                      onChange={(e) => setNamaBadan(e.target.value)}
                      required
                      className="input-field"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="case-badan-npwp" className="block text-[13px] text-[var(--text-muted)] mb-2">
                        NPWP 16 digit badan
                      </label>
                      <input
                        id="case-badan-npwp"
                        type="text"
                        value={npwpBadan16}
                        onChange={(e) => setNpwpBadan16(e.target.value)}
                        maxLength={16}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="case-deposit" className="block text-[13px] text-[var(--text-muted)] mb-2">
                        Saldo awal deposit
                      </label>
                      <input
                        id="case-deposit"
                        type="number"
                        min={0}
                        step={500000}
                        value={initialDeposit}
                        onChange={(e) => setInitialDeposit(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex items-center gap-3 h-[44px] px-3 rounded-sm bg-paper border border-[var(--line)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isPkp}
                        onChange={(e) => setIsPkp(e.target.checked)}
                        className="w-4 h-4 accent-navy"
                      />
                      <span className="text-[15px] text-navy">PKP aktif</span>
                    </label>
                    <select
                      aria-label="Peran awal"
                      value={initialMode}
                      onChange={(e) => setInitialMode(e.target.value as TaxpayerRoleMode)}
                      className="input-field"
                    >
                      <option value="BADAN">WP Badan</option>
                      <option value="OP">WP Orang Pribadi</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-[var(--line)]">
                <button type="submit" className="btn-primary w-full sm:w-auto px-6">
                  Mulai
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
