import React, { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { findStudentByNim, STUDENT_SEEDER } from '../data/studentSeeder';
import { useCoretax } from '../context/CoretaxContext';

export const LoginGate: React.FC = () => {
  const { loginStudent } = useCoretax();
  const [nim, setNim] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = findStudentByNim(nim);
    if (!found) {
      setError('NIM tidak terdaftar pada seeder kelas praktikum. Gunakan NIM terdaftar (contoh: 250414010).');
      return;
    }
    setError('');
    loginStudent(found);
  };

  return (
    <div className="min-h-screen bg-[#E4E4E4] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-[#142143] text-white p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#FFAF00] text-[#142143] text-xs font-bold px-3 py-1 rounded-full tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5" />
              LAPISAN 1 • GERBANG KELAS
            </div>

            <h1 className="mt-6 text-2xl font-extrabold tracking-tight leading-snug">
              Coretax DJP
              <span className="block text-[#FFAF00]">Academic Simulator</span>
            </h1>

            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Portal latihan sistem administrasi perpajakan terintegrasi sesuai{' '}
              <strong className="text-white">PMK No. 81 Tahun 2024</strong> &{' '}
              <strong className="text-white">PMK 131/2024</strong>.
            </p>

            <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#1A5D94] text-white font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Masuk menggunakan NIM terdaftar (akses terbatas kelas).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#1A5D94] text-white font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Pilih preset atau input studi kasus custom dari dosen di Lobby.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#FFAF00] text-[#142143] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Cetak BPE memuat Wajib Pajak kasus & identitas NIM praktikan.</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/15 text-[11px] text-slate-400">
            Mata Kuliah Perpajakan • Kelas 2IF01
            <div className="text-slate-300 font-medium mt-0.5">Dosen: Andryana S.E., M.Ak</div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#142143]">Verifikasi Praktikan</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Masukkan NIM Anda untuk membuka Lobby Studi Kasus.
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#F4F5F7] border border-slate-200 flex items-center justify-center text-[#142143]">
                <KeyRound className="w-5 h-5" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="nim-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Nomor Induk Mahasiswa (NIM)
                </label>
                <input
                  id="nim-input"
                  type="text"
                  value={nim}
                  onChange={(e) => {
                    setNim(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: 250414010"
                  className="w-full px-4 py-3 rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm font-semibold text-[#142143] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1A5D94] focus:ring-2 focus:ring-[#1A5D94]/20 transition-colors"
                  autoFocus
                />
                {error && (
                  <p className="mt-2 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-full bg-[#142143] hover:bg-[#1E3160] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Masuk ke Lobby Studi Kasus
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Seeder Picker for Demo */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                <Users className="w-3.5 h-3.5 text-[#1A5D94]" />
                Akun Seeder Terdaftar (Klik Cepat untuk Uji Coba)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STUDENT_SEEDER.slice(0, 4).map((s) => (
                  <button
                    key={s.nim}
                    type="button"
                    onClick={() => loginStudent(s)}
                    className="flex items-center justify-between text-left px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] hover:bg-[#E4E4E4] border border-transparent hover:border-slate-300 transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#142143] truncate">{s.nama}</div>
                      <div className="text-[11px] text-slate-500">
                        {s.nim} • {s.kelas}
                      </div>
                    </div>
                    <UserCheck className="w-4 h-4 text-slate-400 group-hover:text-[#1A5D94] shrink-0 ml-2" />
                  </button>
                ))}
              </div>
              <div className="mt-2">
                {STUDENT_SEEDER.filter((s) => s.kelas === 'DOSEN').map((d) => (
                  <button
                    key={d.nim}
                    type="button"
                    onClick={() => loginStudent(d)}
                    className="w-full flex items-center justify-between text-left px-3.5 py-2 rounded-xl bg-[#FFAF00]/15 hover:bg-[#FFAF00]/25 border border-[#FFAF00]/40 transition-colors cursor-pointer"
                  >
                    <span className="text-xs font-bold text-[#142143]">
                      Mode Review Dosen: {d.nama} ({d.nim})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#142143]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-6 text-[11px] text-slate-400 leading-relaxed">
            Privasi Terjaga (UU PDP): Simulator tidak meminta NIK KTP asli maupun kredensial DJP Online Anda.
          </p>
        </div>
      </div>
    </div>
  );
};
