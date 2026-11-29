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
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-[420px]">
        <div className="glass p-8">
          <h1 className="text-[32px] font-bold leading-tight text-navy text-center">
            Coretax Simulator
          </h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <input
                id="nim-input"
                type="text"
                value={nim}
                onChange={(e) => {
                  setNim(e.target.value);
                  if (error) setError('');
                }}
                placeholder="NIM"
                aria-label="NIM"
                className="input-field"
                autoFocus
              />
              {error && (
                <p role="alert" className="mt-2 px-2 text-[13px] text-danger">
                  {error}
                </p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              Masuk
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
