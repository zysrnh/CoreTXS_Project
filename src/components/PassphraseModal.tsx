import React, { useState } from 'react';
import { KeyRound, ShieldAlert, X } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';

interface PassphraseModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onClose: () => void;
  onVerified: () => void;
}

export const PassphraseModal: React.FC<PassphraseModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Tanda Tangani & Lanjutkan',
  onClose,
  onVerified,
}) => {
  const { sandbox } = useCoretax();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  if (!open || !sandbox) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (input !== sandbox.profile.passphrase) {
      setError(`Passphrase Kode Otorisasi DJP tidak cocok! (Hint sandbox: ${sandbox.profile.passphrase})`);
      return;
    }
    setInput('');
    setError('');
    onVerified();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#142143]/50 flex items-center justify-center p-4 no-print">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg">
        <div className="bg-[#142143] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FFAF00] text-[#142143] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">{title}</h3>
              <p className="text-[11px] text-slate-300">Kode Otorisasi DJP (KO DJP) — Tanda Tangan Elektronik</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">{description}</p>

          <div className="p-3 rounded-xl bg-[#FFAF00]/15 border border-[#FFAF00]/50 flex items-start gap-2.5 text-[11px] text-[#142143]">
            <ShieldAlert className="w-4 h-4 text-[#D99300] shrink-0 mt-0.5" />
            <div>
              <strong>Passphrase ≠ Password Login:</strong> Di Coretax (PMK 81/2024), Passphrase khusus
              untuk mengesahkan dokumen pajak. Passphrase aktif:{' '}
              <code className="font-bold bg-white px-1.5 py-0.5 rounded">{sandbox.profile.passphrase}</code>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Masukkan Passphrase KO DJP
            </label>
            <input
              type="password"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ketik Passphrase..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 text-sm font-semibold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
              autoFocus
            />
            {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-[#F4F5F7] hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white text-xs font-bold cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
