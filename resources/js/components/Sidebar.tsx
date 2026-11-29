import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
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
  id: RailRouteId;
  label: string;
  icon: LucideIcon;
  dosenOnly?: boolean;
}

const UNIFIED_MENU: MenuItem[] = [
  { id: 'dosen', label: 'Monitoring & Kasus', icon: Users, dosenOnly: true },
  { id: 'studi-kasus', label: 'Studi kasus', icon: FolderKanban },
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
  const [casesExpanded, setCasesExpanded] = useState(true);

  const visibleMenu = UNIFIED_MENU.filter((item) => !item.dosenOnly || isDosen);

  const handleRoute = (route: RailRouteId) => {
    onSelectRoute(route);
    setMobileOpen(false);
  };

  const handleCaseClick = (preset: CaseStudyPreset) => {
    onSelectCase(preset);
    setMobileOpen(false);
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#011E60]/10 no-print">
      <div className="p-4 lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* Brand */}
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#011E60] inline-flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7B700]" />
              </span>
              <span className="text-base font-bold tracking-tight text-[#011E60]">
                Coretax Simulator
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#011E60] hover:bg-[#F2F1EF] cursor-pointer"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>

          {/* Unified Menu */}
          <nav
            aria-label="Menu utama"
            className={`${mobileOpen ? 'block' : 'hidden'} lg:block space-y-1`}
          >
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isCaseRoot = item.id === 'studi-kasus';
              const active = activeRoute === item.id;

              if (isCaseRoot) {
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleRoute('studi-kasus')}
                        className={`flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#011E60] text-[#F2F1EF]'
                            : 'text-[#011E60]/75 hover:bg-[#F2F1EF] hover:text-[#011E60]'
                        }`}
                      >
                        <Icon size={17} strokeWidth={1.75} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCasesExpanded((v) => !v)}
                        aria-label="Tampilkan daftar studi kasus"
                        className="w-8 h-9 inline-flex items-center justify-center rounded-lg text-[#011E60]/55 hover:bg-[#F2F1EF] hover:text-[#011E60] cursor-pointer"
                      >
                        {casesExpanded ? (
                          <ChevronDown size={15} strokeWidth={1.75} />
                        ) : (
                          <ChevronRight size={15} strokeWidth={1.75} />
                        )}
                      </button>
                    </div>

                    {casesExpanded && cases.length > 0 && (
                      <div className="ml-4 pl-3 border-l border-[#011E60]/12 space-y-1">
                        {cases.map((preset) => {
                          const isActiveCase = hasSandbox && activeCaseId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleCaseClick(preset)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer truncate block ${
                                isActiveCase
                                  ? 'bg-[#6A7FC0]/20 text-[#011E60] font-semibold'
                                  : 'text-[#011E60]/65 hover:bg-[#F2F1EF] hover:text-[#011E60]'
                              }`}
                            >
                              {preset.judul}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRoute(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#011E60] text-[#F2F1EF]'
                      : 'text-[#011E60]/75 hover:bg-[#F2F1EF] hover:text-[#011E60]'
                  }`}
                >
                  <Icon size={17} strokeWidth={1.75} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block pt-3 border-t border-[#011E60]/10`}>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#011E60]/70 hover:bg-red-50 hover:text-[#B3261E] transition-colors cursor-pointer"
          >
            <LogOut size={17} strokeWidth={1.75} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
