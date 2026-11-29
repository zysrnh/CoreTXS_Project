import React, { useState } from 'react';
import { X } from 'lucide-react';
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
  confirmLabel = 'Sahkan',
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
      setError(`Passphrase tidak cocok. Gunakan ${sandbox.profile.passphrase}.`);
      return;
    }
    setInput('');
    setError('');
    onVerified();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="passphrase-modal-title"
      className="fixed inset-0 z-50 bg-[#011E60]/40 flex items-center justify-center p-4 no-print animate-backdrop-enter"
    >
      <div className="card-surface w-full max-w-[400px] p-6 space-y-5 animate-modal-enter">
        <div className="flex items-start justify-between gap-4">
          <h2 id="passphrase-modal-title" className="text-lg font-bold text-[#011E60]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-9 h-9 -mt-1 -mr-1 rounded-xl text-[#011E60]/60 hover:bg-[#F2F1EF] cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          {description && <p className="text-sm text-[#011E60]/60">{description}</p>}

          <div>
            <input
              type="password"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="Passphrase"
              aria-label="Passphrase"
              className="input-field"
              autoFocus
            />
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#B3261E]">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn-primary">
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
