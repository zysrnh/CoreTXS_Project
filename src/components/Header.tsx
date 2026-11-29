import React from 'react';
import { useCoretax } from '../context/CoretaxContext';

interface HeaderProps {
  pageTitle: string;
  pageSubtitle?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenVendorModal: () => void;
  showSearch?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  pageTitle,
  searchQuery,
  onSearchChange,
  onOpenVendorModal,
  showSearch = false,
}) => {
  const { student, sandbox, switchRole, exitToLobby, resetCurrentCase } = useCoretax();

  if (!student || !sandbox) return null;

  const isImpersonating = sandbox.activeRole === 'BADAN';
  const activeTaxpayerName = isImpersonating
    ? sandbox.profile.namaBadan
    : sandbox.profile.namaOp;

  return (
    <header className="space-y-4 no-print">
      <h1 className="text-[28px] font-bold leading-tight text-navy">{pageTitle}</h1>

      <div className="glass p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => switchRole(isImpersonating ? 'OP' : 'BADAN')}
            className="btn-secondary max-w-full"
          >
            <span className="truncate max-w-[220px]">{activeTaxpayerName}</span>
          </button>

          <button type="button" onClick={onOpenVendorModal} className="btn-secondary">
            Simulasi vendor
          </button>

          <button type="button" onClick={exitToLobby} className="btn-secondary">
            Lobby
          </button>

          <button type="button" onClick={resetCurrentCase} className="btn-secondary">
            Reset
          </button>
        </div>

        {showSearch && (
          <div className="w-full sm:w-[220px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari dokumen"
              aria-label="Cari dokumen"
              className="input-field"
            />
          </div>
        )}
      </div>
    </header>
  );
};
