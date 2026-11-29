import React from 'react';
import {
  ArrowLeftRight,
  Building2,
  FolderKanban,
  RotateCcw,
  Search,
  Send,
  User,
} from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';

interface HeaderProps {
  pageTitle: string;
  pageSubtitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenVendorModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  pageTitle,
  pageSubtitle,
  searchQuery,
  onSearchChange,
  onOpenVendorModal,
}) => {
  const { student, sandbox, switchRole, exitToLobby, resetCurrentCase } = useCoretax();

  if (!student || !sandbox) return null;

  const isImpersonating = sandbox.activeRole === 'BADAN';

  return (
    <header className="space-y-3 no-print">
      {/* Main Topbar */}
      <div className="bg-white rounded-2xl border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-extrabold text-[#142143] truncate">{pageTitle}</h1>
          <p className="text-xs text-slate-500 truncate">{pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input (Reference Image 1 top-right) */}
          <div className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari faktur, billing, SPT..."
              className="pl-9 pr-4 py-2 w-56 rounded-full bg-[#F4F5F7] border border-slate-200 text-xs text-[#142143] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1A5D94]"
            />
          </div>

          {/* Vendor Counterparty Simulator Button */}
          <button
            type="button"
            onClick={onOpenVendorModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1A5D94] hover:bg-[#144975] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Simulasi Vendor</span>
          </button>

          {/* Role Switcher (OP <-> Impersonate PT) */}
          <button
            type="button"
            onClick={() => switchRole(isImpersonating ? 'OP' : 'BADAN')}
            title="Alihkan antara WP Orang Pribadi dan Impersonate WP Badan"
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              isImpersonating
                ? 'bg-[#FFAF00] text-[#142143] border-[#D99300]'
                : 'bg-[#F4F5F7] text-[#142143] border-slate-200 hover:bg-slate-200'
            }`}
          >
            {isImpersonating ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
            <span className="max-w-[140px] truncate">
              {isImpersonating ? sandbox.profile.namaBadan : sandbox.profile.namaOp}
            </span>
            <ArrowLeftRight className="w-3 h-3 opacity-75" />
          </button>

          {/* Back to Lobby */}
          <button
            type="button"
            onClick={exitToLobby}
            title="Ganti Studi Kasus di Lobby"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#F4F5F7] hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Lobby</span>
          </button>

          {/* Reset Sandbox */}
          <button
            type="button"
            onClick={resetCurrentCase}
            title="Reset data simulasi kasus ini ke awal"
            className="p-2 rounded-full bg-[#F4F5F7] hover:bg-red-50 hover:text-red-700 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Impersonate + Praktikan Context Strip */}
      <div
        className={`rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs border ${
          isImpersonating
            ? 'bg-[#FFAF00]/20 border-[#FFAF00] text-[#142143]'
            : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          <span
            className={`w-2 h-2 rounded-full ${isImpersonating ? 'bg-[#D99300]' : 'bg-[#1A5D94]'}`}
          />
          {isImpersonating ? (
            <span>
              Mode <strong>Impersonate Aktif</strong>: Bertindak atas nama{' '}
              <strong>{sandbox.profile.namaBadan}</strong> (NPWP {sandbox.profile.npwpBadan16} •{' '}
              {sandbox.profile.isPkp ? 'PKP Aktif' : 'Non-PKP'})
            </span>
          ) : (
            <span>
              Mode <strong>WP Orang Pribadi</strong>: {sandbox.profile.namaOp} (NPWP {sandbox.profile.npwpOp16} •
              PTKP {sandbox.profile.ptkpStatus})
            </span>
          )}
        </div>

        <div className="text-[11px] font-bold text-[#142143] bg-white/80 px-2.5 py-0.5 rounded-full border border-slate-200/80">
          Praktikan: {student.nama} ({student.nim} • {student.kelas})
        </div>
      </div>
    </header>
  );
};
