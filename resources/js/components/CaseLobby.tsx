import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus, TaxpayerRoleMode } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

const PTKP_LIST: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

export const CaseLobby: React.FC = () => {
  const { student, cases, startPresetCase, startCustomCase } = useCoretax();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(cases[0]?.id ?? '');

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

  const selectedPreset = cases.find((p) => p.id === selectedPresetId) ?? cases[0] ?? null;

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
    <div className="space-y-6">
      {/* User Profile & Overview Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <div className="text-xs font-semibold text-slate-400">Profil pengguna</div>
          <div>
            <div className="text-lg font-bold text-slate-900">{student.nama}</div>
            <div className="text-sm text-slate-500 mt-0.5">
              {student.email ?? `${student.nim.toLowerCase()}@fellow.lpkia.ac.id`}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-sm">
            <div>
              <div className="text-xs text-slate-400">NIM</div>
              <div className="font-semibold text-slate-900">{student.nim}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Kelas</div>
              <div className="font-semibold text-slate-900">{student.kelas}</div>
            </div>
          </div>
        </div>

        {/* Selected Case Feature Card */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0066FF] text-white p-6 flex flex-col justify-between gap-4 shadow-[0_12px_32px_rgba(0,102,255,0.22)]">
          <div>
            <div className="text-xs font-medium text-blue-100">Studi kasus siap dikerjakan</div>
            <div className="text-xl font-bold mt-1">
              {activeTab === 'preset'
                ? selectedPreset?.judul ?? 'Pilih studi kasus'
                : judul || 'Studi kasus custom'}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap gap-6">
              <div>
                <div className="text-xs text-blue-100">Status</div>
                <div className="text-lg font-bold mt-0.5">
                  {activeTab === 'preset'
                    ? selectedPreset
                      ? `${selectedPreset.profile.ptkpStatus}, ${selectedPreset.profile.isPkp ? 'PKP' : 'Non-PKP'}`
                      : '-'
                    : `${ptkpStatus}, ${isPkp ? 'PKP' : 'Non-PKP'}`}
                </div>
              </div>
              <div>
                <div className="text-xs text-blue-100">Deposit awal</div>
                <div className="text-lg font-bold mt-0.5">
                  {activeTab === 'preset'
                    ? selectedPreset
                      ? formatRupiah(selectedPreset.initialDeposit)
                      : '-'
                    : formatRupiah(Number(initialDeposit) || 0)}
                </div>
              </div>
            </div>

            {activeTab === 'preset' && (
              <button
                type="button"
                disabled={!selectedPreset}
                onClick={() => selectedPreset && startPresetCase(selectedPreset)}
                className="h-11 px-6 rounded-xl bg-white hover:bg-blue-50 text-[#0066FF] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Mulai simulasi
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Case List Card */}
      <div className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">Daftar studi kasus ({cases.length})</h2>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('preset')}
              className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'preset' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Dari dosen
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'custom' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Buat custom
            </button>
          </div>
        </div>

        {activeTab === 'preset' ? (
          cases.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Belum ada studi kasus aktif dari dosen.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {cases.map((preset) => {
                const selected = preset.id === selectedPreset?.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 cursor-pointer ${
                      selected
                        ? 'bg-blue-50/40 border-[#0066FF] ring-2 ring-[#0066FF]/15'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="text-base font-bold text-slate-900 leading-snug">
                        {preset.judul}
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                        {preset.deskripsi}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">WP OP</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {preset.profile.namaOp}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">WP Badan</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {preset.profile.namaBadan}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Status</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {preset.profile.ptkpStatus}, {preset.profile.isPkp ? 'PKP' : 'Non-PKP'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Deposit</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {formatRupiah(preset.initialDeposit)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : (
          <form onSubmit={handleStartCustom} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3.5">
                <div>
                  <label htmlFor="case-title" className="block text-xs font-medium text-slate-500 mb-1">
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
                  <label htmlFor="case-op-name" className="block text-xs font-medium text-slate-500 mb-1">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="case-op-npwp" className="block text-xs font-medium text-slate-500 mb-1">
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
                    <label htmlFor="case-ptkp" className="block text-xs font-medium text-slate-500 mb-1">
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

              <div className="space-y-3.5">
                <div>
                  <label htmlFor="case-badan-name" className="block text-xs font-medium text-slate-500 mb-1">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="case-badan-npwp" className="block text-xs font-medium text-slate-500 mb-1">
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
                    <label htmlFor="case-deposit" className="block text-xs font-medium text-slate-500 mb-1">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex items-center gap-3 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPkp}
                      onChange={(e) => setIsPkp(e.target.checked)}
                      className="w-4 h-4 accent-[#0066FF]"
                    />
                    <span className="text-sm text-slate-900">PKP aktif</span>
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

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button type="submit" className="btn-primary w-full sm:w-auto">
                Mulai simulasi
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
