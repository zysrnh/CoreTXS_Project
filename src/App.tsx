import React, { useState } from 'react';
import { BpeModal } from './components/BpeModal';
import { CaseLobby } from './components/CaseLobby';
import { Header } from './components/Header';
import { LoginGate } from './components/LoginGate';
import { PassphraseModal } from './components/PassphraseModal';
import { Sidebar } from './components/Sidebar';
import { VendorSimModal } from './components/VendorSimModal';
import { CoretaxProvider, useCoretax } from './context/CoretaxContext';
import { DashboardPage } from './pages/DashboardPage';
import { EbupotPage } from './pages/EbupotPage';
import { EfakturPage } from './pages/EfakturPage';
import { PaymentPage } from './pages/PaymentPage';
import { PortalSayaPage } from './pages/PortalSayaPage';
import { SptPage } from './pages/SptPage';
import { NavPageId, SptReturn } from './types/coretax';

const PAGE_META: Record<NavPageId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Beranda Coretax DJP',
    subtitle: 'Ringkasan kewajiban perpajakan, saldo deposit, & progres skenario praktikum',
  },
  'portal-profil': {
    title: 'Portal Saya — Profil & Kode Otorisasi',
    subtitle: 'Informasi NPWP 16 digit, NITKU 22 digit, Impersonate WP Badan & Passphrase KO DJP',
  },
  'portal-ledger': {
    title: 'Buku Besar Wajib Pajak (Taxpayer Ledger)',
    subtitle: 'Catatan kronologis kewajiban (Debit) & setoran / deposit pajak (Kredit) di DJP',
  },
  'efaktur-keluaran': {
    title: 'e-Faktur — Pajak Keluaran',
    subtitle: 'Penerbitan Faktur Pajak 17 digit otomatis (PER-11/PJ/2025) & DPP Nilai Lain (PMK 131/2024)',
  },
  'efaktur-masukan': {
    title: 'e-Faktur — Pajak Masukan (Prepopulated)',
    subtitle: 'Pengelolaan faktur masukan otomatis dari lawan transaksi untuk kredit SPT Masa PPN',
  },
  'ebupot-pph21': {
    title: 'e-Bupot — PPh Pasal 21 (TER & UU HPP)',
    subtitle: 'Kalkulator & penerbitan bukti potong skema TER PP 58/2023 dan 5 lapisan Pasal 17 UU HPP',
  },
  'ebupot-unifikasi': {
    title: 'e-Bupot — PPh Unifikasi',
    subtitle: 'Pemotongan PPh Pasal 23 & PPh Final Pasal 4 ayat (2) terintegrasi ke SPT Masa',
  },
  spt: {
    title: 'Pelaporan SPT (Tax Return Lifecycle)',
    subtitle: 'Auto-drafting Konsep SPT -> Sign Passphrase -> Pelunasan Billing / Deposit -> BPE',
  },
  pembayaran: {
    title: 'Pembayaran — Kode Billing & Deposit Pajak',
    subtitle: 'Generator ID Billing 15 digit, top-up Deposit Pajak 411618-100, & simulasi pelunasan NTPN',
  },
};

const PortalShell: React.FC = () => {
  const { student, sandbox } = useCoretax();
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [bpeSpt, setBpeSpt] = useState<SptReturn | null>(null);

  const [passModal, setPassModal] = useState<{
    open: boolean;
    title: string;
    description: string;
    onVerified: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    onVerified: () => {},
  });

  // Lapisan 1: Gerbang Login NIM
  if (!student) {
    return <LoginGate />;
  }

  // Halaman Antara: Lobby Pilih / Input Studi Kasus
  if (!sandbox) {
    return <CaseLobby />;
  }

  const requestPassphrase = (title: string, description: string, onVerified: () => void) => {
    setPassModal({
      open: true,
      title,
      description,
      onVerified: () => {
        setPassModal((p) => ({ ...p, open: false }));
        onVerified();
      },
    });
  };

  const meta = PAGE_META[activePage];

  return (
    <div className="min-h-screen bg-[#E4E4E4] p-3 sm:p-4 lg:p-5 flex gap-4">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((v) => !v)}
      />

      <main className="flex-1 min-w-0 space-y-4">
        <Header
          pageTitle={meta.title}
          pageSubtitle={meta.subtitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenVendorModal={() => setVendorModalOpen(true)}
        />

        <section>
          {activePage === 'dashboard' && (
            <DashboardPage onNavigate={setActivePage} searchQuery={searchQuery} />
          )}
          {activePage === 'portal-profil' && <PortalSayaPage subView="profil" />}
          {activePage === 'portal-ledger' && <PortalSayaPage subView="ledger" />}
          {activePage === 'efaktur-keluaran' && (
            <EfakturPage
              subView="keluaran"
              onRequestPassphrase={requestPassphrase}
              onOpenVendorModal={() => setVendorModalOpen(true)}
            />
          )}
          {activePage === 'efaktur-masukan' && (
            <EfakturPage
              subView="masukan"
              onRequestPassphrase={requestPassphrase}
              onOpenVendorModal={() => setVendorModalOpen(true)}
            />
          )}
          {activePage === 'ebupot-pph21' && (
            <EbupotPage subView="pph21" onRequestPassphrase={requestPassphrase} />
          )}
          {activePage === 'ebupot-unifikasi' && (
            <EbupotPage subView="unifikasi" onRequestPassphrase={requestPassphrase} />
          )}
          {activePage === 'spt' && (
            <SptPage
              onRequestPassphrase={requestPassphrase}
              onOpenBpe={setBpeSpt}
              onNavigate={setActivePage}
            />
          )}
          {activePage === 'pembayaran' && <PaymentPage />}
        </section>
      </main>

      <PassphraseModal
        open={passModal.open}
        title={passModal.title}
        description={passModal.description}
        onClose={() => setPassModal((p) => ({ ...p, open: false }))}
        onVerified={passModal.onVerified}
      />
      <VendorSimModal open={vendorModalOpen} onClose={() => setVendorModalOpen(false)} />
      <BpeModal spt={bpeSpt} onClose={() => setBpeSpt(null)} />
    </div>
  );
};

export function App() {
  return (
    <CoretaxProvider>
      <PortalShell />
    </CoretaxProvider>
  );
}

export default App;
