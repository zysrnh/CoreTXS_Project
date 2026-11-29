import React, { useEffect, useState } from 'react';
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
  focusedCaseId,
  activeSandboxCaseId,
  onStartPreset,
  onContinueActive,
}) => {
  const { student, cases, startPresetCase, startCustomCase } = useCoretax();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    focusedCaseId ?? activeSandboxCaseId ?? cases[0]?.id ?? ''
  );

  useEffect(() => {
    if (focusedCaseId) {
      setSelectedPresetId(focusedCaseId);
      setActiveTab('preset');
    }
  }, [focusedCaseId]);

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
      {/* User Profile & Selected Case Feature Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <div className="text-xs font-semibold text-[#6A7FC0]">Profil pengguna</div>
          <div>
            <div className="text-lg font-bold text-[#011E60]">{student.nama}</div>
            <div className="text-sm text-[#011E60]/65 mt-0.5">
              {student.email ?? `${student.nim.toLowerCase()}@fellow.lpkia.ac.id`}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#011E60]/10 text-sm">
            <div>
              <div className="text-xs text-[#011E60]/55">NIM</div>
              <div className="font-semibold text-[#011E60]">{student.nim}</div>
            </div>
            <div>
              <div className="text-xs text-[#011E60]/55">Kelas</div>
              <div className="font-semibold text-[#011E60]">{student.kelas}</div>
            </div>
          </div>
        </div>

        {/* Selected Case Feature Card (Azul Brant Navy) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#011E60] text-[#F2F1EF] p-6 flex flex-col justify-between gap-4 shadow-[0_12px_32px_rgba(1,30,96,0.16)]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#F2F1EF]/70">
              <span className="w-2 h-2 rounded-full bg-[#F7B700]" />
              Studi kasus siap dikerjakan
            </div>
            <div className="text-xl font-bold mt-1.5">
              {activeTab === 'preset'
                ? selectedPreset?.judul ?? 'Pilih studi kasus'
                : judul || 'Studi kasus custom'}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap gap-6">
              <div>
                <div className="text-xs text-[#F2F1EF]/65">Status</div>
                <div className="text-lg font-bold mt-0.5">
                  {activeTab === 'preset'
                    ? selectedPreset
                      ? `${selectedPreset.profile.ptkpStatus}, ${selectedPreset.profile.isPkp ? 'PKP' : 'Non-PKP'}`
                      : '-'
                    : `${ptkpStatus}, ${isPkp ? 'PKP' : 'Non-PKP'}`}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#F2F1EF]/65">Deposit awal</div>
                <div className="text-lg font-bold mt-0.5">
                  {activeTab === 'preset'
                    ? selectedPreset
                      ? formatRupiah(selectedPreset.initialDeposit)
                      : '-'
                    : formatRupiah(Number(initialDeposit) || 0)}
                </div>
              </div>
            </div>

            {activeTab === 'preset' && selectedPreset && (
              activeSandboxCaseId === selectedPreset.id && onContinueActive ? (
                <button
                  type="button"
                  onClick={onContinueActive}
                  className="h-11 px-6 rounded-xl bg-[#F7B700] hover:bg-[#ffd043] text-[#011E60] text-sm font-bold transition-colors cursor-pointer"
                >
                  Lanjutkan simulasi
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onStartPreset ? onStartPreset(selectedPreset) : startPresetCase(selectedPreset)
                  }
                  className="h-11 px-6 rounded-xl bg-[#F2F1EF] hover:bg-white text-[#011E60] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Kerjakan simulasi
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Detail Soal Lengkap untuk Kasus Terpilih */}
      {activeTab === 'preset' && selectedPreset && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#011E60]/10 pb-4">
            <div>
              <div className="text-xs font-semibold text-[#6A7FC0]">Detail soal studi kasus</div>
              <h2 className="text-lg font-bold text-[#011E60] mt-0.5">{selectedPreset.judul}</h2>
            </div>
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-[#011E60]/8 text-[#011E60]">
              {selectedPreset.fokusMateri || 'Praktikum Coretax'}
            </span>
          </div>

          <p className="text-sm text-[#011E60]/80 leading-relaxed">{selectedPreset.deskripsi}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F2F1EF]/70 space-y-1.5">
              <div className="font-bold text-[#011E60]">Data WP Orang Pribadi (PIC)</div>
              <div className="text-[#011E60]/80">{selectedPreset.profile.namaOp}</div>
              <div className="text-[#011E60]/60 font-mono">NPWP: {selectedPreset.profile.npwpOp16}</div>
              <div className="text-[#011E60]/60">PTKP: {selectedPreset.profile.ptkpStatus}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F2F1EF]/70 space-y-1.5">
              <div className="font-bold text-[#011E60]">Data WP Badan</div>
              <div className="text-[#011E60]/80">{selectedPreset.profile.namaBadan}</div>
              <div className="text-[#011E60]/60 font-mono">NPWP: {selectedPreset.profile.npwpBadan16}</div>
              <div className="text-[#011E60]/60">
                Status: {selectedPreset.profile.isPkp ? 'PKP Aktif' : 'Non-PKP'}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F2F1EF]/70 space-y-1.5">
              <div className="font-bold text-[#011E60]">Bekal awal & pengaturan dosen</div>
              <div className="text-[#011E60]/80">
                Saldo Deposit: <strong>{formatRupiah(selectedPreset.initialDeposit)}</strong>
              </div>
              <div className="text-[#011E60]/60">
                Mode: <strong>{selectedPreset.initialMode === 'BADAN' ? 'WP Badan' : 'Orang Pribadi'}</strong> · Kelas:{' '}
                <strong>
                  {selectedPreset.targetClass && selectedPreset.targetClass !== 'ALL'
                    ? selectedPreset.targetClass
                    : 'Semua kelas'}
                </strong>
              </div>
              <div className="text-[#011E60]/60">
                Batas waktu:{' '}
                <strong>
                  {selectedPreset.durationLimitMinutes && selectedPreset.durationLimitMinutes > 0
                    ? `${selectedPreset.durationLimitMinutes} menit`
                    : 'Fleksibel'}
                </strong>{' '}
                · Passphrase: <code className="font-semibold text-[#011E60]">{selectedPreset.profile.passphrase}</code>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#011E60]/[0.03] border border-[#011E60]/10 space-y-2">
            <div className="text-xs font-bold text-[#011E60]">Alur pengerjaan (6 langkah)</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs text-[#011E60]/75">
              <div>1. Cek/isi saldo deposit</div>
              <div>2. Buat faktur / bupot</div>
              <div>3. Buat konsep SPT</div>
              <div>4. Posting data SPT</div>
              <div>5. Bayar deposit / billing</div>
              <div>6. Lapor & cetak BPE</div>
            </div>
          </div>
        </div>
      )}

      {/* Case List Card */}
      <div className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#011E60]">Daftar studi kasus ({cases.length})</h2>

          <div className="inline-flex p-1 rounded-xl bg-[#F2F1EF] text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('preset')}
              className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'preset' ? 'bg-white text-[#011E60] shadow-sm' : 'text-[#011E60]/60'
              }`}
            >
              Dari dosen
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
            <p className="py-8 text-center text-sm text-[#011E60]/50">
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
                    className={`text-left p-5 rounded-xl border transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.99] flex flex-col justify-between gap-4 cursor-pointer ${
                      selected
                        ? 'bg-[#6A7FC0]/12 border-[#011E60] ring-2 ring-[#F7B700]/70'
                        : 'bg-[#F2F1EF]/65 border-[#011E60]/10 hover:border-[#6A7FC0]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="text-base font-bold text-[#011E60] leading-snug">
                        {preset.judul}
                      </div>
                      <p className="text-xs text-[#011E60]/65 line-clamp-3 leading-relaxed">
                        {preset.deskripsi}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#011E60]/10 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#011E60]/55">WP OP</span>
                        <span className="font-semibold text-[#011E60] text-right">
                          {preset.profile.namaOp}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#011E60]/55">WP Badan</span>
                        <span className="font-semibold text-[#011E60] text-right">
                          {preset.profile.namaBadan}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#011E60]/55">Status</span>
                        <span className="font-semibold text-[#011E60] text-right">
                          {preset.profile.ptkpStatus}, {preset.profile.isPkp ? 'PKP' : 'Non-PKP'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#011E60]/55">Deposit</span>
                        <span className="font-semibold text-[#011E60] text-right">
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
        )}
      </div>
    </div>
  );
};
