import React from 'react';
import { useCoretax } from '../context/CoretaxContext';

interface HeaderProps {
  pageTitle: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onOpenVendorModal?: () => void;
  showSearch?: boolean;
  showSandboxActions?: boolean;
  extraAction?: React.ReactNode;
}

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

export const Header: React.FC<HeaderProps> = ({
  pageTitle,
  searchQuery = '',
  onSearchChange,
  onOpenVendorModal,
  showSearch = false,
  showSandboxActions = false,
  extraAction,
}) => {
  const { student, sandbox, switchRole, resetCurrentCase } = useCoretax();

  if (!student) return null;

  const isImpersonating = sandbox?.activeRole === 'BADAN';
  const activeTaxpayerName = sandbox
    ? isImpersonating
      ? sandbox.profile.namaBadan
      : sandbox.profile.namaOp
    : '';

  return (
    <header className="space-y-4 no-print">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[32px] font-bold leading-tight text-navy">{pageTitle}</h1>

        <div className="glass-tile !rounded-pill p-2 pr-4 inline-flex items-center gap-3 max-w-full">
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-pill bg-navy text-paper text-[13px] font-semibold inline-flex items-center justify-center shrink-0"
          >
            {getInitial(student.nama)}
          </span>
          <div className="flex flex-wrap items-baseline gap-2 min-w-0">
            <span className="text-[15px] font-medium text-navy truncate">{student.nama}</span>
            <span className="text-[13px] text-[var(--text-muted)] shrink-0">{student.nim}</span>
          </div>
        </div>
      </div>

      {(showSandboxActions || extraAction) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {showSandboxActions && sandbox && (
              <>
                <button
                  type="button"
                  onClick={() => switchRole(isImpersonating ? 'OP' : 'BADAN')}
                  className="btn-secondary max-w-full"
                >
                  <span className="truncate max-w-[200px]">{activeTaxpayerName}</span>
                </button>

                {onOpenVendorModal && (
                  <button type="button" onClick={onOpenVendorModal} className="btn-secondary">
                    Simulasi vendor
                  </button>
                )}

                <button type="button" onClick={resetCurrentCase} className="btn-secondary">
                  Reset
                </button>
              </>
            )}
            {extraAction}
          </div>

          {showSearch && onSearchChange && (
            <div className="w-full sm:w-[260px]">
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
      )}
    </header>
  );
};
