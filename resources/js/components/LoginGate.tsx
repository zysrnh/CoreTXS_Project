import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';

export const LoginGate: React.FC = () => {
  const { loginByNim } = useCoretax();
  const [nim, setNim] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const res = await loginByNim(nim);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message ?? 'NIM tidak ditemukan. Masukkan NIM yang terdaftar.');
      return;
    }
    setError('');
  };

  return (
    <div className="relative min-h-screen bg-[#FCFCFD] text-slate-900 flex flex-col items-center justify-between px-4 py-8 overflow-hidden select-none">
      {/* Subtle Decorative Background Shapes (Scholarly Reference Style) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 text-slate-100"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <polygon points="100,0 120,65 185,35 140,90 200,115 135,130 165,190 105,145 75,200 75,135 10,160 55,105 0,75 65,65 35,10 90,55" />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute left-10 top-1/2 -translate-y-1/2 w-28 h-28"
        viewBox="0 0 120 120"
        fill="none"
      >
        <circle cx="60" cy="60" r="24" fill="#E2E8F0" />
        <ellipse
          cx="60"
          cy="60"
          rx="48"
          ry="14"
          transform="rotate(-18 60 60)"
          stroke="#3B82F6"
          strokeWidth="3.5"
        />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute bottom-14 left-24 w-16 h-16 text-slate-100"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z" />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute right-14 top-1/3 w-12 h-12 text-[#76D617]"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M50 0 C55 38 62 45 100 50 C62 55 55 62 50 100 C45 62 38 55 0 50 C38 45 45 38 50 0 Z" />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute right-8 bottom-1/3 w-32 h-32"
        viewBox="0 0 140 140"
        fill="none"
      >
        <path
          d="M25 45 L88 92 C98 100 112 96 116 84 C120 70 106 58 92 64 C78 70 82 90 96 98"
          stroke="#E2E8F0"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <polygon points="18,40 31,42 23,52" fill="#0F172A" />
        <rect
          x="104"
          y="96"
          width="16"
          height="14"
          rx="3"
          transform="rotate(28 104 96)"
          fill="#F472B6"
        />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -bottom-10 right-16 w-40 h-40 text-slate-100"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z" />
      </svg>

      {/* Top Brand */}
      <div className="relative z-10 pt-2 flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-[#0066FF] inline-flex items-center justify-center">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F7B700]" />
        </span>
        <span className="text-lg font-bold tracking-tight text-slate-900">
          Coretax Simulator
        </span>
      </div>

      {/* Centered White Login Card */}
      <div className="relative z-10 w-full max-w-[400px] my-8">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_16px_48px_rgba(15,23,42,0.08)] p-8 sm:p-10 select-text">
          <h1 className="text-2xl font-bold text-slate-900 text-center">Masuk</h1>
          <p className="mt-1.5 text-sm text-slate-500 text-center">
            Masukkan NIM untuk mengakses simulator.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="nim-input" className="block text-xs font-medium text-slate-500 mb-1.5">
                NIM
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
                className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20 transition-colors"
                autoFocus
              />
              {error && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#B3261E]">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        </div>
      </div>

      {/* Minimal Footer */}
      <footer className="relative z-10 pb-2 text-xs text-slate-400 text-center">
        Coretax DJP Academic Simulator
      </footer>
    </div>
  );
};
