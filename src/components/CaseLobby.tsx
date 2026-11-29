import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  FolderPlus,
  LogOut,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { CASE_PRESETS } from '../data/casePresets';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus, TaxpayerRoleMode } from '../types/coretax';
import { formatRupiah } from '../utils/taxCalculator';

const PTKP_LIST: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

export const CaseLobby: React.FC = () => {
  const { student, logoutStudent, startPresetCase, startCustomCase } = useCoretax();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');

  const [judul, setJudul] = useState('Studi Kasus Soal Pertemuan Perpajakan');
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
    <div className="min-h-screen bg-[#E4E4E4] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Praktikan Bar */}
        <header className="bg-white rounded-2xl border border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#142143] text-[#FFAF00] flex items-center justify-center font-extrabold text-sm">
              CT
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-[#142143]">Coretax DJP Simulator</span>
                <span className="text-[11px] font-bold bg-[#FFAF00] text-[#142143] px-2.5 py-0.5 rounded-full">
                  LOBBY STUDI KASUS
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih skenario latihan atau buat profil Wajib Pajak custom sesuai soal dosen sebelum masuk simulator.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right bg-[#F4F5F7] px-3.5 py-1.5 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-[#142143]">{student.nama}</div>
              <div className="text-[11px] text-slate-500">
                NIM: {student.nim} • Kelas {student.kelas}
              </div>
            </div>
            <button
              type="button"
              onClick={logoutStudent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4F5F7] hover:bg-red-50 hover:text-red-700 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </header>

        {/* Mode Switcher Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex bg-white p-1.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('preset')}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'preset'
                  ? 'bg-[#142143] text-white'
                  : 'text-slate-600 hover:text-[#142143]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Preset Studi Kasus ({CASE_PRESETS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'custom'
                  ? 'bg-[#142143] text-white'
                  : 'text-slate-600 hover:text-[#142143]'
              }`}
            >
              <FolderPlus className="w-3.5 h-3.5" />
              Input Studi Kasus Custom (Soal Dosen)
            </button>
          </div>

          <div className="text-xs text-slate-600 bg-white px-4 py-2 rounded-full border border-slate-200 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1A5D94]" />
            Identitas <strong>{student.nim}</strong> otomatis tercetak di BPE hasil praktikum.
          </div>
        </div>

        {/* Tab 1: Preset Case Studies */}
        {activeTab === 'preset' ? (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {CASE_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-[#1A5D94] transition-colors shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F4F5F7] text-[#1A5D94]">
                      {preset.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {preset.initialMode === 'BADAN' ? 'Mode PT (PKP)' : 'Mode WP OP'}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-extrabold text-[#142143] leading-snug">
                    {preset.judul}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{preset.deskripsi}</p>

                  <div className="mt-5 p-3.5 rounded-xl bg-[#F4F5F7] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">WP OP / PIC</span>
                      <span className="font-semibold text-[#142143] truncate max-w-[165px]">
                        {preset.profile.namaOp}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">WP Badan</span>
                      <span className="font-semibold text-[#142143] truncate max-w-[165px]">
                        {preset.profile.namaBadan}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">PTKP / PKP</span>
                      <span className="font-semibold text-[#1A5D94]">
                        {preset.profile.ptkpStatus} • {preset.profile.isPkp ? 'PKP Aktif' : 'Non-PKP'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                      <span className="text-slate-500">Deposit Awal</span>
                      <span className="font-bold text-[#142143]">
                        {formatRupiah(preset.initialDeposit)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-[11px] text-slate-400 mb-3">{preset.fokusMateri}</div>
                  <button
                    type="button"
                    onClick={() => startPresetCase(preset)}
                    className="w-full py-2.5 px-4 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Masuk Ruang Simulator
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Tab 2: Custom Case Study Form */
          <form
            onSubmit={handleStartCustom}
            className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm"
          >
            <div className="flex items-center gap-2.5 pb-5 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-[#FFAF00] text-[#142143] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#142143]">
                  Buat Profil Studi Kasus Custom (Dari Soal Dosen)
                </h3>
                <p className="text-xs text-slate-500">
                  Isi identitas tokoh WP Orang Pribadi maupun WP Badan sesuai soal pertemuan hari ini.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: WP OP */}
              <div className="p-5 rounded-2xl bg-[#F4F5F7] space-y-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#142143] uppercase tracking-wider">
                  <User className="w-4 h-4 text-[#1A5D94]" />
                  Data Wajib Pajak Orang Pribadi (OP / PIC)
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Judul Studi Kasus</label>
                  <input
                    type="text"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nama WP Orang Pribadi</label>
                  <input
                    type="text"
                    value={namaOp}
                    onChange={(e) => setNamaOp(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NPWP 16 Digit OP</label>
                    <input
                      type="text"
                      value={npwpOp16}
                      onChange={(e) => setNpwpOp16(e.target.value)}
                      maxLength={16}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Status PTKP</label>
                    <select
                      value={ptkpStatus}
                      onChange={(e) => setPtkpStatus(e.target.value as PtkpStatus)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#142143] focus:outline-none focus:border-[#1A5D94]"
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

              {/* Right: WP Badan */}
              <div className="p-5 rounded-2xl bg-[#F4F5F7] space-y-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#142143] uppercase tracking-wider">
                  <Building2 className="w-4 h-4 text-[#1A5D94]" />
                  Data WP Badan (Untuk Fitur Impersonate)
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Perusahaan / PT</label>
                  <input
                    type="text"
                    value={namaBadan}
                    onChange={(e) => setNamaBadan(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NPWP 16 Digit Badan</label>
                    <input
                      type="text"
                      value={npwpBadan16}
                      onChange={(e) => setNpwpBadan16(e.target.value)}
                      maxLength={16}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Saldo Awal Deposit (Rp)</label>
                    <input
                      type="number"
                      min={0}
                      step={500000}
                      value={initialDeposit}
                      onChange={(e) => setInitialDeposit(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPkp}
                      onChange={(e) => setIsPkp(e.target.checked)}
                      className="rounded text-[#142143]"
                    />
                    <span className="text-xs font-semibold text-[#142143]">Status PKP Aktif</span>
                  </label>
                  <select
                    value={initialMode}
                    onChange={(e) => setInitialMode(e.target.value as TaxpayerRoleMode)}
                    className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#142143] focus:outline-none focus:border-[#1A5D94]"
                  >
                    <option value="BADAN">Mulai sebagai Impersonate PT</option>
                    <option value="OP">Mulai sebagai WP OP</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Passphrase KO DJP default: <code className="bg-[#F4F5F7] px-2 py-0.5 rounded font-bold text-[#142143]">PajakAman!2026</code> (bisa diubah di Portal Saya).
              </p>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Mulai Simulasi Studi Kasus
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
