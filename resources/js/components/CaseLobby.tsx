import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus, TaxpayerRoleMode } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

const PTKP_LIST: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

export const CaseLobby: React.FC = () => {
  const { student, cases, startPresetCase, startCustomCase } = useCoretax();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');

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

  const selectedPreset = cases.find((p) => p.id === selectedPresetId) ?? null;

  const runCustomStart = () => {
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

  const handleStartCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCustomStart();
  };

  const featureTitle =
    activeTab === 'preset'
      ? selectedPreset?.judul ?? 'Pilih studi kasus'
      : judul.trim() || 'Studi kasus custom';

  const featureStatus =
    activeTab === 'preset'
      ? selectedPreset
        ? `${selectedPreset.profile.ptkpStatus}, ${selectedPreset.profile.isPkp ? 'PKP' : 'Non-PKP'}`
        : '-'
      : `${ptkpStatus}, ${isPkp ? 'PKP' : 'Non-PKP'}`;

  const featureDeposit =
    activeTab === 'preset'
      ? selectedPreset
        ? formatRupiah(selectedPreset.initialDeposit)
        : '-'
      : formatRupiah(Number(initialDeposit) || 0);

  const canStart = activeTab === 'preset' ? Boolean(selectedPreset) : Boolean(judul.trim() && namaOp.trim() && namaBadan.trim());

  const handleFeatureStart = () => {
    if (activeTab === 'preset') {
      if (selectedPreset) startPresetCase(selectedPreset);
    } else if (canStart) {
      runCustomStart();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-navy rounded-panel p-6 text-paper space-y-6">
        <div className="text-[20px] font-semibold leading-snug">{featureTitle}</div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-wrap gap-8">
            <div>
              <div className="text-[13px] text-[var(--paper-muted)]">Status</div>
              <div className="text-[24px] font-bold leading-tight mt-1">{featureStatus}</div>
            </div>
            <div>
              <div className="text-[13px] text-[var(--paper-muted)]">Deposit</div>
              <div className="text-[24px] font-bold leading-tight mt-1">{featureDeposit}</div>
            </div>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={handleFeatureStart}
            className="h-[48px] px-8 rounded-pill bg-paper text-navy text-[15px] font-medium transition-opacity duration-150 ease-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Mulai
          </button>
        </div>
      </div>

      <div>
        <div
          role="tablist"
          aria-label="Jenis studi kasus"
          className="inline-flex items-center p-1 rounded-pill bg-[var(--fill)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'preset'}
            onClick={() => setActiveTab('preset')}
            className={`min-h-[44px] px-6 rounded-pill text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
              activeTab === 'preset'
                ? 'bg-paper text-navy font-semibold'
                : 'text-[var(--text-muted)] font-normal'
            }`}
          >
            Preset
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'custom'}
            onClick={() => setActiveTab('custom')}
            className={`min-h-[44px] px-6 rounded-pill text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
              activeTab === 'custom'
                ? 'bg-paper text-navy font-semibold'
                : 'text-[var(--text-muted)] font-normal'
            }`}
          >
            Custom
          </button>
        </div>
      </div>

      {activeTab === 'preset' ? (
        <div
          role="listbox"
          aria-label="Daftar studi kasus preset"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {cases.map((preset) => {
            const selected = preset.id === selectedPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => setSelectedPresetId(preset.id)}
                className="glass-tile p-[20px] text-left flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                <div className="space-y-2 min-w-0">
                  <div className="text-[18px] font-semibold leading-snug text-navy truncate">
                    {preset.judul}
                  </div>
                  <p className="text-[13px] text-[var(--text-muted)] line-clamp-3">
                    {preset.deskripsi}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--line)] divide-y divide-[var(--line)] text-[13px]">
                  <div className="py-2 first:pt-0 flex justify-between gap-3">
                    <span className="text-[var(--text-muted)] shrink-0">WP OP</span>
                    <span className="text-navy font-semibold text-right truncate">
                      {preset.profile.namaOp}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between gap-3">
                    <span className="text-[var(--text-muted)] shrink-0">WP Badan</span>
                    <span className="text-navy font-semibold text-right truncate">
                      {preset.profile.namaBadan}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between gap-3">
                    <span className="text-[var(--text-muted)] shrink-0">Status</span>
                    <span className="text-navy font-semibold text-right">
                      {preset.profile.ptkpStatus}, {preset.profile.isPkp ? 'PKP' : 'Non-PKP'}
                    </span>
                  </div>
                  <div className="py-2 last:pb-0 flex justify-between gap-3">
                    <span className="text-[var(--text-muted)] shrink-0">Deposit</span>
                    <span className="text-navy font-semibold text-right">
                      {formatRupiah(preset.initialDeposit)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleStartCustomSubmit} className="glass-tile p-[20px] space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="case-title"
                  className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                >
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
                <label
                  htmlFor="case-op-name"
                  className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                >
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
                  <label
                    htmlFor="case-op-npwp"
                    className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                  >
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
                  <label
                    htmlFor="case-ptkp"
                    className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                  >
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
                <label
                  htmlFor="case-badan-name"
                  className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                >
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
                  <label
                    htmlFor="case-badan-npwp"
                    className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                  >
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
                  <label
                    htmlFor="case-deposit"
                    className="block text-[13px] text-[var(--text-muted)] mb-2 px-2"
                  >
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
                <label className="flex items-center gap-3 h-[48px] px-[20px] rounded-pill bg-[rgba(242,241,239,0.9)] cursor-pointer">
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
        </form>
      )}
    </div>
  );
};
