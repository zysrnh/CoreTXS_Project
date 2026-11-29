import React, { useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Home,
  LayoutPanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Shield,
  X,
} from 'lucide-react';
import { NavPageId } from '../types/coretax';
import { useCoretax } from '../context/CoretaxContext';
import { formatRupiah } from '../utils/taxCalculator';

interface SidebarProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  page?: NavPageId;
  badge?: number;
  children?: { id: NavPageId; label: string; count?: number }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  drawerOpen,
  onToggleDrawer,
}) => {
  const { sandbox, missionProgress } = useCoretax();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    portal: true,
    efaktur: true,
    ebupot: false,
  });

  if (!sandbox) return null;

  const prepopCount = sandbox.invoices.filter((i) => i.direction === 'MASUKAN' && i.prepopulated).length;
  const outputCount = sandbox.invoices.filter((i) => i.direction === 'KELUARAN').length;
  const pendingBills = sandbox.billings.filter((b) => b.status === 'BELUM_BAYAR').length;
  const conceptSpts = sandbox.spts.filter((s) => s.status !== 'DILAPORKAN').length;

  const groups: NavGroup[] = [
    { id: 'dashboard', label: 'Beranda', icon: Home, page: 'dashboard' },
    {
      id: 'portal',
      label: 'Portal Saya',
      icon: Shield,
      children: [
        { id: 'portal-profil', label: 'Profil & KO DJP' },
        { id: 'portal-ledger', label: 'Buku Besar WP', count: sandbox.ledger.length },
      ],
    },
    {
      id: 'efaktur',
      label: 'e-Faktur',
      icon: FileSpreadsheet,
      badge: prepopCount > 0 ? prepopCount : undefined,
      children: [
        { id: 'efaktur-keluaran', label: 'Faktur Keluaran', count: outputCount },
        { id: 'efaktur-masukan', label: 'Pajak Masukan', count: prepopCount },
      ],
    },
    {
      id: 'ebupot',
      label: 'e-Bupot',
      icon: Receipt,
      children: [
        { id: 'ebupot-pph21', label: 'PPh 21 (TER & HPP)' },
        { id: 'ebupot-unifikasi', label: 'PPh Unifikasi' },
      ],
    },
    {
      id: 'spt',
      label: 'Pelaporan SPT',
      icon: FileCheck2,
      page: 'spt',
      badge: conceptSpts > 0 ? conceptSpts : undefined,
    },
    {
      id: 'pembayaran',
      label: 'Pembayaran',
      icon: CreditCard,
      page: 'pembayaran',
      badge: pendingBills > 0 ? pendingBills : undefined,
    },
  ];

  const isGroupActive = (g: NavGroup) =>
    g.page === activePage || (g.children?.some((c) => c.id === activePage) ?? false);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="flex shrink-0 gap-3 no-print">
      {/* Primary Collapsible Pill/Floating Sidebar (Reference Image 2 Style) */}
      <div
        className={`bg-[#F4F5F7] rounded-2xl border border-slate-200/90 flex flex-col justify-between transition-all duration-200 ${
          collapsed ? 'w-[72px] items-center py-4 px-2' : 'w-[248px] py-4 px-3.5'
        }`}
      >
        <div className="w-full">
          {/* Logo Header */}
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1.5'} pb-4 border-b border-slate-200/80`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#142143] text-[#FFAF00] flex items-center justify-center font-extrabold text-sm shrink-0">
                CT
              </div>
              {!collapsed && (
                <div>
                  <div className="text-sm font-extrabold text-[#142143] leading-none">Coretax</div>
                  <div className="text-[10px] font-semibold text-slate-500 mt-1">DJP Simulator</div>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Perkecil Sidebar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#142143] hover:bg-white transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
          </div>

          {collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Perluas Sidebar"
              className="mt-3 w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-white hover:text-[#142143] transition-colors cursor-pointer mx-auto"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {/* Navigation Items */}
          <nav className="mt-4 space-y-1.5">
            {groups.map((group) => {
              const Icon = group.icon;
              const active = isGroupActive(group);
              const expanded = Boolean(openGroups[group.id]);

              if (collapsed) {
                const targetPage = group.page ?? group.children?.[0]?.id ?? 'dashboard';
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => onNavigate(targetPage)}
                    title={group.label}
                    className={`relative w-11 h-11 rounded-full flex items-center justify-center mx-auto transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#142143] text-white'
                        : 'text-slate-600 hover:bg-white hover:text-[#142143]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    {group.badge !== undefined && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FFAF00] text-[#142143] text-[10px] font-extrabold flex items-center justify-center">
                        {group.badge}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <div key={group.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (group.page) {
                        onNavigate(group.page);
                      } else {
                        toggleGroup(group.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#142143] text-white'
                        : 'text-slate-700 hover:bg-white hover:text-[#142143]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{group.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {group.badge !== undefined && (
                        <span
                          className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                            active ? 'bg-[#FFAF00] text-[#142143]' : 'bg-[#142143] text-white'
                          }`}
                        >
                          {group.badge}
                        </span>
                      )}
                      {group.children &&
                        (expanded ? (
                          <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 opacity-80" />
                        ))}
                    </span>
                  </button>

                  {/* Tree Connector Submenu (Reference Image 2 Style) */}
                  {group.children && expanded && (
                    <div className="ml-5 mt-1.5 pl-3.5 border-l border-slate-300 space-y-1">
                      {group.children.map((child) => {
                        const childActive = activePage === child.id;
                        return (
                          <button
                            key={child.id}
                            type="button"
                            onClick={() => onNavigate(child.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-full text-xs transition-colors cursor-pointer ${
                              childActive
                                ? 'bg-white text-[#142143] font-bold border border-slate-200'
                                : 'text-slate-600 hover:text-[#142143] hover:bg-white/70 font-medium'
                            }`}
                          >
                            <span className="truncate">{child.label}</span>
                            {child.count !== undefined && (
                              <span className="text-[10px] font-bold text-slate-400">{child.count}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Drawer Toggle */}
        <div className="pt-4 border-t border-slate-200/80 w-full">
          <button
            type="button"
            onClick={onToggleDrawer}
            title="Panel Cepat & Misi Praktikum"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-0' : 'justify-between px-3.5'
            } py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              drawerOpen
                ? 'bg-white text-[#142143] border border-slate-200'
                : 'text-slate-600 hover:bg-white hover:text-[#142143]'
            }`}
          >
            <span className="flex items-center gap-2">
              <LayoutPanelLeft className="w-4 h-4 text-[#1A5D94]" />
              {!collapsed && <span>Panel Skenario</span>}
            </span>
            {!collapsed && (
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFAF00] text-[#142143]">
                {missionProgress.completedCount}/3
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Contextual Quick-Drawer Subpanel (Reference Image 1 & Right Panel Image 2 Style) */}
      {drawerOpen && (
        <div className="hidden xl:flex w-[228px] bg-[#F4F5F7] rounded-2xl border border-slate-200/90 p-3.5 flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200">
              <span className="text-xs font-extrabold text-[#142143] flex items-center gap-1.5">
                <BookOpenCheck className="w-4 h-4 text-[#1A5D94]" />
                Ringkasan & Misi
              </span>
              <button
                type="button"
                onClick={onToggleDrawer}
                className="p-1 rounded-lg text-slate-400 hover:text-[#142143] hover:bg-white cursor-pointer"
                aria-label="Tutup Panel Cepat"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Insight Card (Reference Image 1 top-left card) */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#1A5D94]">
                Saldo Deposit 411618
              </div>
              <div className="text-base font-extrabold text-[#142143] mt-1">
                {formatRupiah(sandbox.depositBalance)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Siap dipakai untuk pemindahbukuan SPT Kurang Bayar.
              </p>
            </div>

            {/* Quick Folder Cards */}
            <button
              type="button"
              onClick={() => onNavigate('efaktur-keluaran')}
              className="w-full text-left bg-white hover:border-[#1A5D94] rounded-xl border border-slate-200/80 p-3 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-[#142143]">e-Faktur PPN</div>
                <div className="text-[11px] text-slate-500">
                  {outputCount} keluar • {prepopCount} masuk
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('spt')}
              className="w-full text-left bg-white hover:border-[#1A5D94] rounded-xl border border-slate-200/80 p-3 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-[#142143]">Arsip SPT & BPE</div>
                <div className="text-[11px] text-slate-500">
                  {sandbox.spts.filter((s) => s.status === 'DILAPORKAN').length} dilaporkan
                </div>
              </div>
              <FileText className="w-4 h-4 text-[#1A5D94]" />
            </button>

            {/* Guided Missions Checklist */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#142143]">Checklist Praktikum</span>
                <span className="text-[10px] font-bold text-[#1A5D94]">
                  {Math.round((missionProgress.completedCount / 3) * 100)}%
                </span>
              </div>
              {[
                { done: missionProgress.depositDone, label: '1. Miliki Saldo Deposit Pajak' },
                { done: missionProgress.ppnFlowDone, label: '2. Lapor SPT Masa PPN (BPE)' },
                { done: missionProgress.pph21FlowDone, label: '3. Lapor SPT PPh 21 / OP' },
              ].map((m) => (
                <div key={m.label} className="flex items-start gap-2 text-[11px]">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold ${
                      m.done ? 'bg-[#15803D] text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {m.done ? '✓' : '•'}
                  </span>
                  <span className={m.done ? 'text-slate-400 line-through' : 'text-slate-700 font-medium'}>
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[10px] text-slate-400 px-1 pt-3 border-t border-slate-200">
            Acuan: PMK 81/2024 • PMK 131/2024
          </div>
        </div>
      )}
    </aside>
  );
};
