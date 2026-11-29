import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';

export const LoginGate: React.FC = () => {
  const { loginWithEmail, registerFellowPassword } = useCoretax();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get('auth_error');
    if (authError) {
      setError(authError);
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const res =
      mode === 'login'
        ? await loginWithEmail(email, password)
        : await registerFellowPassword(email, password, confirmPassword);

    setSubmitting(false);
    if (!res.ok) {
      setError(res.message ?? 'Gagal masuk.');
      return;
    }
    setError('');
  };

  return (
    <div className="relative min-h-screen bg-[#FCFCFD] text-slate-900 flex flex-col items-center justify-between px-4 py-8 overflow-hidden select-none">
      {/* Subtle Decorative Background Shapes */}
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
      <div className="relative z-10 w-full max-w-[420px] my-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_16px_48px_rgba(15,23,42,0.08)] p-8 sm:p-9 select-text">
          <h1 className="text-2xl font-bold text-slate-900 text-center">
            {mode === 'login' ? 'Masuk' : 'Buat password'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 text-center">
            {mode === 'login'
              ? 'Gunakan akun Google atau email fellow terdaftar.'
              : 'Aktivasi akun fellow yang NIM-nya terdaftar.'}
          </p>

          {/* Option 1: Google Login */}
          <a
            href="/auth/google/redirect"
            className="mt-6 w-full h-11 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF]"
          >
            <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
              />
              <path
                fill="#34A853"
                d="M3.7 7.3l3.2 2.3C7.8 7.5 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 8.3 2.6 5.1 4.6 3.7 7.3z"
              />
              <path
                fill="#FBBC05"
                d="M12 21.4c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.4 2.9 4.5 5.5 8.8 5.5z"
              />
              <path
                fill="#4285F4"
                d="M20.8 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.1 2.4-2.1 3.1l3 2.5c1.8-1.7 2.4-4.2 2.4-7.9z"
              />
            </svg>
            Masuk dengan Google
          </a>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">atau</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Segmented Mode: Masuk | Buat password */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 text-xs font-semibold mb-4">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-9 rounded-lg transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`h-9 rounded-lg transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Buat password
            </button>
          </div>

          {/* Option 2: Email Fellow + Password */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="email-input" className="block text-xs font-medium text-slate-500 mb-1">
                Email fellow
              </label>
              <input
                id="email-input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="250414010@fellow.lpkia.ac.id"
                required
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20 transition-colors"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="password-input" className="block text-xs font-medium text-slate-500 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                  required
                  className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="confirm-input" className="block text-xs font-medium text-slate-500 mb-1">
                  Konfirmasi password
                </label>
                <input
                  id="confirm-input"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Ulangi password"
                  required
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20 transition-colors"
                />
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs font-medium text-[#B3261E]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Simpan & masuk'}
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
