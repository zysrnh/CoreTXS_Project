import React, { useState } from 'react';
import { BpeModal } from './components/BpeModal';
import { CaseLobby } from './components/CaseLobby';
import { Header } from './components/Header';
import { LoginGate } from './components/LoginGate';
import { PassphraseModal } from './components/PassphraseModal';
import { RailRouteId, Sidebar } from './components/Sidebar';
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

const PAGE_META: Record<NavPageId, { title: string }> = {
  dashboard: { title: 'Beranda' },
  'portal-profil': { title: 'Profil pajak' },
  'portal-ledger': { title: 'Buku besar' },
  'efaktur-keluaran': { title: 'Faktur keluaran' },
  'efaktur-masukan': { title: 'Pajak masukan' },
  'ebupot-pph21': { title: 'Bukti potong 21' },
  'ebupot-unifikasi': { title: 'PPh unifikasi' },
  spt: { title: 'Pelaporan SPT' },
  pembayaran: { title: 'Pembayaran' },
};

const PortalShell: React.FC = () => {
  const { student, sandbox, exitToLobby, logoutStudent } = useCoretax();
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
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
  const showDosenView = isDosen && !dosenSimulatorMode && !sandbox;

  const activeRoute: RailRouteId = showDosenView
    ? 'dosen'
    : !sandbox
    ? 'studi-kasus'
    : activePage;

  const pageTitle = showDosenView
    ? 'Monitoring kelas'
    : !sandbox
    ? 'Studi kasus'
    : PAGE_META[activePage].title;

  const handleSelectRoute = (route: RailRouteId) => {
    if (route === 'dosen') {
      if (sandbox) exitToLobby();
      setDosenSimulatorMode(false);
      return;
    }
    if (route === 'studi-kasus') {
      if (sandbox) exitToLobby();
      setDosenSimulatorMode(true);
      return;
    }
    if (sandbox) {
      setActivePage(route);
    }
  };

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

  return (
    <div className="min-h-screen p-3 pb-24 md:p-6">
      <div className="glass !rounded-shell max-w-[1280px] mx-auto p-4 flex flex-col md:flex-row gap-4 items-stretch">
        <Sidebar
          activeRoute={activeRoute}
          hasSandbox={Boolean(sandbox)}
          isDosen={isDosen}
          onSelectRoute={handleSelectRoute}
          onLogout={logoutStudent}
        />

        <main className="w-full flex-1 min-w-0 py-4 px-2 md:px-6 space-y-6">
          <Header
            pageTitle={pageTitle}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenVendorModal={() => setVendorModalOpen(true)}
            showSearch={Boolean(sandbox) && activePage === 'dashboard'}
            showSandboxActions={Boolean(sandbox)}
          />

          <section>
            {showDosenView ? (
              <DosenDashboardPage />
            ) : !sandbox ? (
              <CaseLobby />
            ) : (
              <>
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
              </>
            )}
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
