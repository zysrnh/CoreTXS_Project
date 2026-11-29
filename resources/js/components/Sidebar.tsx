import React, { useState } from 'react';
import {
  BookOpen,
  CreditCard,
  FileCheck2,
  FileText,
  FolderKanban,
  Home,
  Inbox,
  Layers,
  LogOut,
  LucideIcon,
  Menu,
  Receipt,
  User,
  Users,
  X,
} from 'lucide-react';
import { CaseStudyPreset, NavPageId } from '../types/coretax';

export type RailRouteId = 'dosen' | 'studi-kasus' | NavPageId;

interface SidebarProps {
  activeRoute: RailRouteId;
  hasSandbox: boolean;
  activeCaseId?: string | null;
  cases: CaseStudyPreset[];
  isDosen: boolean;
  onSelectRoute: (route: RailRouteId) => void;
  onSelectCase: (preset: CaseStudyPreset) => void;
  onLogout: () => void;
}

interface MenuItem {
  id: NavPageId;
  label: string;
  icon: LucideIcon;
}

const SIMULATOR_MENU: MenuItem[] = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'portal-profil', label: 'Profil pajak', icon: User },
  { id: 'portal-ledger', label: 'Buku besar', icon: BookOpen },
  { id: 'efaktur-keluaran', label: 'Faktur keluaran', icon: FileText },
  { id: 'efaktur-masukan', label: 'Pajak masukan', icon: Inbox },
  { id: 'ebupot-pph21', label: 'Bukti potong 21', icon: Receipt },
  { id: 'ebupot-unifikasi', label: 'PPh unifikasi', icon: Layers },
  { id: 'spt', label: 'Pelaporan SPT', icon: FileCheck2 },
  { id: 'pembayaran', label: 'Pembayaran', icon: CreditCard },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  hasSandbox,
  activeCaseId,
  cases,
  isDosen,
  onSelectRoute,
  onSelectCase,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleRoute = (route: RailRouteId) => {
    onSelectRoute(route);
    setMobileOpen(false);
  };

  const handleCaseClick = (preset: CaseStudyPreset) => {
    onSelectCase(preset);
    setMobileOpen(false);
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 no-print">
      <div className="p-4 lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-between gap-4">
        <div className="space-y-5">
          {/* Brand */}
          <div className="flex items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#0066FF] inline-flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7B700]" />
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900">
                Coretax Simulator
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>

          <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block space-y-5`}>
            {/* Dosen Panel Link */}
            {isDosen && (
              <div className="space-y-1">
                <div className="px-2.5 text-xs font-semibold text-slate-400">Dosen</div>
                <button
                  type="button"
                  onClick={() => handleRoute('dosen')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    activeRoute === 'dosen'
                      ? 'bg-[#0066FF] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Users size={18} strokeWidth={1.75} />
                  <span>Monitoring & Kasus</span>
                </button>
              </div>
            )}

            {/* Studi Kasus dari Dosen */}
            <div className="space-y-1">
              <div className="flex items-center justify-between px-2.5">
                <span className="text-xs font-semibold text-slate-400">Studi kasus</span>
                <button
                  type="button"
                  onClick={() => handleRoute('studi-kasus')}
                  className={`text-xs font-medium cursor-pointer ${
                    activeRoute === 'studi-kasus'
                      ? 'text-[#0066FF]'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Semua
                </button>
              </div>

              <div className="space-y-1">
                {cases.map((preset) => {
                  const isActiveCase = hasSandbox && activeCaseId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleCaseClick(preset)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                        isActiveCase
                          ? 'bg-[#0066FF]/10 text-[#0066FF] font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                      }`}
                    >
                      <FolderKanban size={16} strokeWidth={1.75} className="shrink-0" />
                      <span className="truncate">{preset.judul}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Simulator Modules */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <div className="px-2.5 text-xs font-semibold text-slate-400">Menu simulator</div>
              {SIMULATOR_MENU.map((item) => {
                const Icon = item.icon;
                const active = hasSandbox && activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!hasSandbox}
                    onClick={() => handleRoute(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors ${
                      !hasSandbox
                        ? 'text-slate-300 cursor-not-allowed'
                        : active
                        ? 'bg-[#0066FF] text-white font-semibold cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium cursor-pointer'
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.75} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block pt-3 border-t border-slate-100`}>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-[#B3261E] transition-colors cursor-pointer"
          >
            <LogOut size={17} strokeWidth={1.75} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
