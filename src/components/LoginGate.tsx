import React, { useState } from 'react';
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
      setError('NIM tidak ditemukan. Masukkan NIM yang terdaftar.');
      return;
    }
    setError('');
    loginStudent(found);
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[400px]">
        <div className="glass p-6 md:p-8">
          <h1 className="text-[28px] font-bold leading-tight text-navy">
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
                <p role="alert" className="mt-2 text-[13px] text-danger">
                  {error}
                </p>
              )}
            </div>

            <button type="submit" className="btn-primary w-full">
              Masuk
            </button>
          </form>
        </div>

        {import.meta.env.DEV && (
          <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
            {STUDENT_SEEDER.map((s) => (
              <button
                key={s.nim}
                type="button"
                onClick={() => loginStudent(s)}
                className="min-h-[44px] px-2 text-[13px] text-navy underline-offset-4 hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                {s.nama}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
