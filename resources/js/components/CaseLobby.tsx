import React, { useState } from 'react';
import { CustomSelect } from './CustomSelect';
import { useCoretax } from '../context/CoretaxContext';
import { CaseStudyPreset, PtkpStatus, TaxpayerRoleMode } from '../types/coretax';
import { formatRupiah, formatThousands, parseDigits } from '../utils/taxCalculator';

const PTKP_LIST: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

interface CaseLobbyProps {
  focusedCaseId?: string | null;
  activeSandboxCaseId?: string | null;
  onStartPreset?: (preset: CaseStudyPreset) => void;
  onContinueActive?: () => void;
}

export const CaseLobby: React.FC<CaseLobbyProps> = ({
  activeSandboxCaseId,
  onStartPreset,
  onContinueActive,
}) => {
  const { student, cases, startPresetCase, startCustomCase } = useCoretax();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');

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
    <div className="space-y-5">
      {/* Strip Profil Mahasiswa Ringkas */}
      <div className="card-surface px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <div>
            <span className="text-xs font-semibold text-[#6A7FC0]">Praktikan</span>
            <div className="text-lg font-bold text-[#011E60]">{student.nama}</div>
          </div>
          <div className="text-sm text-[#011E60]/75 space-x-3">
            <span>
              NIM: <strong className="text-[#011E60]">{student.nim}</strong>
            </span>
            <span>·</span>
            <span>
              Kelas: <strong className="text-[#011E60]">{student.kelas}</strong>
            </span>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2F1EF] text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('preset')}
            className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'preset' ? 'bg-white text-[#011E60] shadow-sm' : 'text-[#011E60]/60'
            }`}
          >
            Dari dosen ({cases.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'custom' ? 'bg-white text-[#011E60] shadow-sm' : 'text-[#011E60]/60'
            }`}
          >
            Buat custom
          </button>
        </div>
      </div>

      {activeTab === 'preset' ? (
        cases.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-[#011E60]/55">
            Belum ada studi kasus aktif untuk kelas <strong>{student.kelas}</strong>.
          </div>
        ) : (
          <div className="space-y-4">
            {cases.map((preset) => {
              const isRunning = activeSandboxCaseId === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`card-surface overflow-hidden border transition-all ${
                    isRunning ? 'border-[#011E60] ring-2 ring-[#F7B700]/70' : 'border-[#011E60]/10'
                  }`}
                >
                  {/* Header Kasus */}
                  <div className="px-6 py-5 bg-[#011E60]/[0.03] border-b border-[#011E60]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-xl font-bold text-[#011E60]">{preset.judul}</h2>
                        {isRunning && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F7B700]/25 text-[#011E60]">
                            Sedang aktif
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-medium text-[#6A7FC0]">
                        {preset.fokusMateri || 'Praktikum Coretax'}
                      </div>
                    </div>

                    {isRunning && onContinueActive ? (
                      <button
                        type="button"
                        onClick={onContinueActive}
                        className="h-11 px-6 rounded-xl bg-[#F7B700] hover:bg-[#ffd043] text-[#011E60] text-sm font-bold transition-colors cursor-pointer shrink-0"
                      >
                        Lanjutkan simulasi
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onStartPreset ? onStartPreset(preset) : startPresetCase(preset)
                        }
                        className="btn-primary shrink-0"
                      >
                        Kerjakan simulasi
                      </button>
                    )}
                  </div>

                  {/* Detail Langsung Kelihatan */}
                  <div className="p-6 space-y-5">
                    <p className="text-base text-[#011E60]/85 leading-relaxed">{preset.deskripsi}</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="p-4 rounded-xl bg-[#F2F1EF]/75 space-y-1.5">
                        <div className="font-bold text-[#011E60]">WP Orang Pribadi (PIC)</div>
                        <div className="text-[#011E60]/85">{preset.profile.namaOp}</div>
                        <div className="text-[#011E60]/65 font-mono text-xs">{preset.profile.npwpOp16}</div>
                        <div className="text-[#011E60]/65">PTKP: {preset.profile.ptkpStatus}</div>
                      </div>

                      <div className="p-4 rounded-xl bg-[#F2F1EF]/75 space-y-1.5">
                        <div className="font-bold text-[#011E60]">WP Badan</div>
                        <div className="text-[#011E60]/85">{preset.profile.namaBadan}</div>
                        <div className="text-[#011E60]/65 font-mono text-xs">
                          {preset.profile.npwpBadan16}
                        </div>
                        <div className="text-[#011E60]/65">
                          Status: {preset.profile.isPkp ? 'PKP Aktif' : 'Non-PKP'}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-[#F2F1EF]/75 space-y-1.5">
                        <div className="font-bold text-[#011E60]">Pengaturan & Bekal</div>
                        <div className="text-[#011E60]/85">
                          Mode:{' '}
                          <strong>
                            {preset.initialMode === 'BADAN' ? 'WP Badan' : 'Orang Pribadi'}
                          </strong>{' '}
                          · Kelas:{' '}
                          <strong>
                            {preset.targetClass && preset.targetClass !== 'ALL'
                              ? preset.targetClass
                              : 'Semua kelas'}
                          </strong>
                        </div>
                        <div className="text-[#011E60]/85">
                          Deposit: <strong>{formatRupiah(preset.initialDeposit)}</strong> · Waktu:{' '}
                          <strong>
                            {preset.durationLimitMinutes && preset.durationLimitMinutes > 0
                              ? `${preset.durationLimitMinutes} menit`
                              : 'Fleksibel'}
                          </strong>
                        </div>
                        <div className="text-[#011E60]/65">
                          Passphrase:{' '}
                          <code className="font-semibold text-[#011E60]">
                            {preset.profile.passphrase}
                          </code>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="card-surface p-6">
          <form onSubmit={handleStartCustom} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3.5">
                <div>
                  <label htmlFor="case-title" className="block text-xs font-medium text-[#011E60]/70 mb-1">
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
                  <label htmlFor="case-op-name" className="block text-xs font-medium text-[#011E60]/70 mb-1">
                    Nama wajib pajak orang pribadi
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
                    <label htmlFor="case-op-npwp" className="block text-xs font-medium text-[#011E60]/70 mb-1">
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
                    <label htmlFor="case-ptkp" className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      Status PTKP
                    </label>
                    <CustomSelect
                      value={ptkpStatus}
                      onChange={(val) => setPtkpStatus(val as PtkpStatus)}
                      ariaLabel="Status PTKP"
                      options={PTKP_LIST.map((st) => ({ value: st, label: st }))}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label htmlFor="case-badan-name" className="block text-xs font-medium text-[#011E60]/70 mb-1">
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
                    <label htmlFor="case-badan-npwp" className="block text-xs font-medium text-[#011E60]/70 mb-1">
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
                    <label htmlFor="case-deposit" className="block text-xs font-medium text-[#011E60]/70 mb-1">
                      Saldo awal deposit
                    </label>
                    <input
                      id="case-deposit"
                      type="text"
                      inputMode="numeric"
                      value={formatThousands(initialDeposit)}
                      onChange={(e) => setInitialDeposit(parseDigits(e.target.value))}
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex items-center gap-3 h-11 px-3.5 rounded-xl bg-[#F2F1EF]/65 border border-[#011E60]/15 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPkp}
                      onChange={(e) => setIsPkp(e.target.checked)}
                      className="w-4 h-4 accent-[#011E60]"
                    />
                    <span className="text-sm text-[#011E60]">PKP aktif</span>
                  </label>
                  <CustomSelect
                    value={initialMode}
                    onChange={(val) => setInitialMode(val as TaxpayerRoleMode)}
                    ariaLabel="Peran awal"
                    options={[
                      { value: 'BADAN', label: 'WP Badan' },
                      { value: 'OP', label: 'WP Orang Pribadi' },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[#011E60]/10">
              <button type="submit" className="btn-primary w-full sm:w-auto">
                Mulai simulasi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
