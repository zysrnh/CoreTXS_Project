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
import { DosenDashboardPage } from './pages/DosenDashboardPage';
import { EbupotPage } from './pages/EbupotPage';
import { EfakturPage } from './pages/EfakturPage';
import { PaymentPage } from './pages/PaymentPage';
import { PortalSayaPage } from './pages/PortalSayaPage';
import { SptPage } from './pages/SptPage';
import { NavPageId, SptReturn } from './types/coretax';

const PAGE_META: Record<NavPageId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Beranda', subtitle: '' },
  'portal-profil': { title: 'Profil pajak', subtitle: '' },
  'portal-ledger': { title: 'Buku besar', subtitle: '' },
  'efaktur-keluaran': { title: 'Faktur keluaran', subtitle: '' },
  'efaktur-masukan': { title: 'Pajak masukan', subtitle: '' },
  'ebupot-pph21': { title: 'Bukti potong 21', subtitle: '' },
  'ebupot-unifikasi': { title: 'PPh unifikasi', subtitle: '' },
  spt: { title: 'Pelaporan SPT', subtitle: '' },
  pembayaran: { title: 'Pembayaran', subtitle: '' },
};

const PortalShell: React.FC = () => {
  const { student, sandbox } = useCoretax();
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [bpeSpt, setBpeSpt] = useState<SptReturn | null>(null);
  const [dosenSimulatorMode, setDosenSimulatorMode] = useState(false);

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

  if (!student) {
    return <LoginGate />;
  }

  const isDosen = student.role === 'dosen' || student.kelas === 'DOSEN';

  if (isDosen && !dosenSimulatorMode && !sandbox) {
    return <DosenDashboardPage onOpenSimulator={() => setDosenSimulatorMode(true)} />;
  }

  if (!sandbox) {
    return (
      <CaseLobby
        onOpenDosenView={isDosen ? () => setDosenSimulatorMode(false) : undefined}
      />
    );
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
    <div className="min-h-screen bg-bg px-4 py-6 md:px-6 md:py-8">
      <div className="max-w-[1100px] mx-auto flex flex-col lg:flex-row gap-6 items-start">
        <Sidebar
          activePage={activePage}
          onNavigate={(page) => {
            setActivePage(page);
            setDrawerOpen(false);
          }}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          drawerOpen={drawerOpen}
          onToggleDrawer={() => setDrawerOpen((v) => !v)}
        />

        <main className="w-full flex-1 min-w-0 space-y-6">
          <Header
            pageTitle={meta.title}
            pageSubtitle={meta.subtitle}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenVendorModal={() => setVendorModalOpen(true)}
            showSearch={activePage === 'dashboard'}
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
      </div>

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
