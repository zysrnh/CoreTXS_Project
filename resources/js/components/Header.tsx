import React from 'react';
import { useCoretax } from '../context/CoretaxContext';

interface HeaderProps {
  pageTitle: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onOpenVendorModal?: () => void;
  showSearch?: boolean;
  showSandboxActions?: boolean;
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
    <header className="bg-white border-b border-[#011E60]/10 no-print">
      <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#011E60] truncate">{pageTitle}</h1>
          {sandbox && (
            <p className="text-xs text-[#011E60]/60 truncate mt-0.5">{sandbox.caseTitle}</p>
          )}
        </div>

        <div className="flex items-center gap-3 max-w-full">
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#011E60] text-[#F2F1EF] text-sm font-semibold inline-flex items-center justify-center shrink-0"
          >
            {getInitial(student.nama)}
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#011E60] truncate">{student.nama}</div>
            <div className="text-xs text-[#011E60]/60">{student.nim}</div>
          </div>
        </div>
      </div>

      {showSandboxActions && sandbox && (
        <div className="px-4 sm:px-6 py-3 border-t border-[#011E60]/10 bg-[#F2F1EF]/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => switchRole(isImpersonating ? 'OP' : 'BADAN')}
              className="btn-secondary max-w-full"
            >
              <span className="truncate max-w-[220px]">
                {isImpersonating ? 'Mode Badan: ' : 'Mode OP: '}
                {activeTaxpayerName}
              </span>
            </button>

            {onOpenVendorModal && (
              <button type="button" onClick={onOpenVendorModal} className="btn-secondary">
                Simulasi vendor
              </button>
            )}

            <button type="button" onClick={resetCurrentCase} className="btn-secondary">
              Reset kasus
            </button>
          </div>

          {showSearch && onSearchChange && (
            <div className="w-full sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari dokumen..."
                aria-label="Cari dokumen"
                className="input-field bg-white"
              />
            </div>
          )}
        </div>
      )}
    </header>
  );
};
