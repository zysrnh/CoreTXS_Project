import React, { useEffect, useMemo, useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { StudentRecord } from '../types/coretax';

interface DemoAccountsResponse {
  enabled?: boolean;
  students?: StudentRecord[];
}

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

function getFirstName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts[0] || name.trim();
}

export const LoginGate: React.FC = () => {
  const { loginByNim } = useCoretax();
  const [nim, setNim] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<StudentRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/students', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: DemoAccountsResponse | null) => {
        if (!active || !data) return;
        if (data.enabled && Array.isArray(data.students) && data.students.length > 0) {
          setDemoEnabled(true);
          setDemoAccounts(data.students);
        } else {
          setDemoEnabled(false);
          setDemoAccounts([]);
        }
      })
      .catch(() => {
        if (!active) return;
        setDemoEnabled(false);
        setDemoAccounts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstNameCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const acc of demoAccounts) {
      const first = getFirstName(acc.nama).toLowerCase();
      counts.set(first, (counts.get(first) ?? 0) + 1);
    }
    return counts;
  }, [demoAccounts]);

  const authenticate = async (targetNim: string) => {
    if (submitting) return;
    setSubmitting(true);
    const res = await loginByNim(targetNim);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message ?? 'NIM tidak ditemukan. Masukkan NIM yang terdaftar.');
      return;
    }
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await authenticate(nim);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-[420px]">
        <div className="glass p-8">
          <h1 className="text-[32px] font-bold leading-tight text-navy">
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

        {demoEnabled && demoAccounts.length > 0 && (
          <div className="glass mt-4 p-[20px]">
            <div className="text-[13px] text-[var(--text-muted)]">Akun demo</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {demoAccounts.map((acc) => {
                const first = getFirstName(acc.nama);
                const label =
                  (firstNameCounts.get(first.toLowerCase()) ?? 0) > 1 ? acc.nama : first;
                return (
                  <button
                    key={acc.nim}
                    type="button"
                    disabled={submitting}
                    onClick={() => void authenticate(acc.nim)}
                    className="glass-tile !rounded-pill min-h-[44px] pl-2 pr-4 inline-flex items-center gap-2 text-[15px] text-navy transition-opacity duration-150 ease-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer disabled:opacity-50"
                  >
                    <span
                      aria-hidden="true"
                      className="w-[28px] h-[28px] rounded-pill bg-navy text-paper text-[13px] font-semibold inline-flex items-center justify-center shrink-0"
                    >
                      {getInitial(acc.nama)}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
