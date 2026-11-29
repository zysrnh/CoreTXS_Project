import React from 'react';
import { Menu, X } from 'lucide-react';
import { NavPageId } from '../types/coretax';
import { useCoretax } from '../context/CoretaxContext';

interface SidebarProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

interface NavSection {
  label?: string;
  items: { id: NavPageId; label: string }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    items: [{ id: 'dashboard', label: 'Beranda' }],
  },
  {
    label: 'Portal saya',
    items: [
      { id: 'portal-profil', label: 'Profil pajak' },
      { id: 'portal-ledger', label: 'Buku besar' },
    ],
  },
  {
    label: 'e-Faktur',
    items: [
      { id: 'efaktur-keluaran', label: 'Faktur keluaran' },
      { id: 'efaktur-masukan', label: 'Pajak masukan' },
    ],
  },
  {
    label: 'e-Bupot',
    items: [
      { id: 'ebupot-pph21', label: 'Bukti potong 21' },
      { id: 'ebupot-unifikasi', label: 'PPh unifikasi' },
    ],
  },
  {
    label: 'SPT dan setor',
    items: [
      { id: 'spt', label: 'Pelaporan SPT' },
      { id: 'pembayaran', label: 'Pembayaran' },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  drawerOpen,
  onToggleDrawer,
}) => {
  const { sandbox } = useCoretax();

  if (!sandbox) return null;

  return (
    <aside className="w-full lg:w-[220px] shrink-0 no-print">
      <div className="glass p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-semibold text-navy">Coretax Simulator</span>
          <button
            type="button"
            onClick={onToggleDrawer}
            aria-label={drawerOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={drawerOpen}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-sm text-navy hover:bg-paper transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            {drawerOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>

        <nav
          aria-label="Menu utama"
          className={`${drawerOpen ? 'block' : 'hidden'} lg:block mt-4 space-y-4`}
        >
          {NAV_SECTIONS.map((section, idx) => (
            <div key={section.label ?? idx} className="space-y-1">
              {section.label && (
                <div className="px-3 pt-2 text-[13px] text-[var(--text-muted)]">
                  {section.label}
                </div>
              )}
              {section.items.map((item) => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full text-left min-h-[44px] px-3 rounded-sm text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                      active
                        ? 'bg-paper text-navy font-semibold border-l-4 border-accent'
                        : 'text-[var(--text-muted)] hover:bg-paper hover:text-navy font-normal'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};
