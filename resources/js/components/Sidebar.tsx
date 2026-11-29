import React, { useState } from 'react';
import {
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  LucideIcon,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { NavPageId } from '../types/coretax';

export type RailRouteId =
  | 'dosen'
  | 'dosen-mahasiswa'
  | 'dosen-kasus'
  | 'studi-kasus'
  | NavPageId;

interface SidebarProps {
  activeRoute: RailRouteId;
  hasSandbox: boolean;
  activeCaseTitle?: string | null;
  isDosen: boolean;
  onSelectRoute: (route: RailRouteId) => void;
  onLogout: () => void;
}

interface MenuItem {
  id: RailRouteId;
  label: string;
  icon: LucideIcon;
  dosenOnly?: boolean;
  requiresSandbox?: boolean;
}

const UNIFIED_MENU: MenuItem[] = [
  { id: 'dosen', label: 'Monitoring', icon: Users, dosenOnly: true },
  { id: 'dosen-mahasiswa', label: 'Daftar mahasiswa', icon: GraduationCap, dosenOnly: true },
  { id: 'dosen-kasus', label: 'Kelola studi kasus', icon: FolderKanban, dosenOnly: true },
  { id: 'studi-kasus', label: 'Studi kasus', icon: FolderKanban },
  { id: 'dashboard', label: 'Ruang simulasi', icon: LayoutDashboard, requiresSandbox: true },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  hasSandbox,
  activeCaseTitle,
  isDosen,
  onSelectRoute,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleMenu = UNIFIED_MENU.filter((item) => {
    if (isDosen) return Boolean(item.dosenOnly);
    if (item.dosenOnly) return false;
    if (item.requiresSandbox && !hasSandbox) return false;
    return true;
  });

  const handleRoute = (route: RailRouteId) => {
    onSelectRoute(route);
    setMobileOpen(false);
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#011E60]/10 no-print">
      <div className="p-4 lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* Brand */}
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#011E60] inline-flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105">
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
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#011E60] hover:bg-[#F2F1EF] active:scale-95 transition-all duration-150 cursor-pointer"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>

          {/* Menu Utama */}
          <nav
            aria-label="Menu utama"
            className={`${mobileOpen ? 'block animate-page-enter' : 'hidden'} lg:block space-y-1`}
          >
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const active =
                item.id === 'dashboard'
                  ? activeRoute !== 'studi-kasus' && !isDosen
                  : activeRoute === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRoute(item.id)}
                  className={`group w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                    active
                      ? 'bg-[#011E60] text-[#F2F1EF] shadow-sm'
                      : 'text-[#011E60]/75 hover:bg-[#F2F1EF] hover:text-[#011E60] hover:translate-x-0.5'
                  }`}
                >
                  <Icon
                    size={17}
                    strokeWidth={1.75}
                    className="shrink-0 transition-transform duration-150 group-hover:scale-110"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Indikator Kasus Aktif */}
          {!isDosen && hasSandbox && activeCaseTitle && (
            <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block p-3.5 rounded-xl bg-[#F2F1EF]/85 border border-[#011E60]/10 space-y-1`}>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6A7FC0]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F7B700]" />
                Sedang dikerjakan
              </div>
              <div className="text-xs font-bold text-[#011E60] leading-snug">
                {activeCaseTitle}
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block pt-3 border-t border-[#011E60]/10`}>
          <button
            type="button"
            onClick={onLogout}
            className="group w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#011E60]/70 hover:bg-red-50 hover:text-[#B3261E] active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer"
          >
            <LogOut
              size={17}
              strokeWidth={1.75}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
