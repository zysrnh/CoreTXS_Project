import React from 'react';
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
  Receipt,
  User,
  Users,
} from 'lucide-react';
import { NavPageId } from '../types/coretax';

export type RailRouteId = 'dosen' | 'studi-kasus' | NavPageId;

interface SidebarProps {
  activeRoute: RailRouteId;
  hasSandbox: boolean;
  isDosen: boolean;
  onSelectRoute: (route: RailRouteId) => void;
  onLogout: () => void;
}

interface RailItem {
  id: RailRouteId;
  label: string;
  icon: LucideIcon;
  requiresSandbox?: boolean;
  dosenOnly?: boolean;
}

const RAIL_ITEMS: RailItem[] = [
  { id: 'dosen', label: 'Monitoring kelas', icon: Users, dosenOnly: true },
  { id: 'studi-kasus', label: 'Studi kasus', icon: FolderKanban },
  { id: 'dashboard', label: 'Beranda', icon: Home, requiresSandbox: true },
  { id: 'portal-profil', label: 'Profil pajak', icon: User, requiresSandbox: true },
  { id: 'portal-ledger', label: 'Buku besar', icon: BookOpen, requiresSandbox: true },
  { id: 'efaktur-keluaran', label: 'Faktur keluaran', icon: FileText, requiresSandbox: true },
  { id: 'efaktur-masukan', label: 'Pajak masukan', icon: Inbox, requiresSandbox: true },
  { id: 'ebupot-pph21', label: 'Bukti potong 21', icon: Receipt, requiresSandbox: true },
  { id: 'ebupot-unifikasi', label: 'PPh unifikasi', icon: Layers, requiresSandbox: true },
  { id: 'spt', label: 'Pelaporan SPT', icon: FileCheck2, requiresSandbox: true },
  { id: 'pembayaran', label: 'Pembayaran', icon: CreditCard, requiresSandbox: true },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  hasSandbox,
  isDosen,
  onSelectRoute,
  onLogout,
}) => {
  const visibleItems = RAIL_ITEMS.filter((item) => !item.dosenOnly || isDosen);

  return (
    <aside
      aria-label="Navigasi utama"
      className="no-print fixed bottom-0 left-0 right-0 z-40 m-3 rounded-pill bg-navy p-2 flex items-center justify-between gap-1 overflow-x-auto md:static md:m-0 md:w-[72px] md:shrink-0 md:self-stretch md:rounded-shell md:p-3 md:flex-col md:overflow-visible"
    >
      <nav
        aria-label="Menu utama"
        className="flex items-center gap-1 md:flex-col md:gap-2"
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          const disabled = Boolean(item.requiresSandbox && !hasSandbox);

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectRoute(item.id)}
              aria-label={item.label}
              title={item.label}
              aria-current={active ? 'page' : undefined}
              className={`w-12 h-12 rounded-pill inline-flex items-center justify-center shrink-0 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                disabled
                  ? 'text-[var(--paper-muted)] opacity-40 cursor-not-allowed'
                  : active
                  ? 'bg-paper text-navy cursor-pointer'
                  : 'text-[var(--paper-muted)] hover:text-paper cursor-pointer'
              }`}
            >
              <Icon size={20} strokeWidth={1.75} />
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onLogout}
        aria-label="Keluar"
        title="Keluar"
        className="w-12 h-12 rounded-pill inline-flex items-center justify-center shrink-0 text-[var(--paper-muted)] hover:text-paper transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
      >
        <LogOut size={20} strokeWidth={1.75} />
      </button>
    </aside>
  );
};
