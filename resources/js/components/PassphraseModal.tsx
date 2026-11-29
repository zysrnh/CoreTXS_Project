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
      className="fixed inset-0 z-50 bg-[rgba(1,30,96,0.4)] flex items-center justify-center p-4 no-print"
    >
      <div className="glass w-full max-w-[400px] p-6 md:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="passphrase-modal-title" className="text-[20px] font-semibold text-navy">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-sm text-navy hover:bg-paper transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          {description && (
            <p className="text-[15px] text-[var(--text-muted)] max-w-[70ch]">{description}</p>
          )}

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
              <p role="alert" className="mt-2 text-[13px] text-danger">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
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
