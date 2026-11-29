import React, { useState } from 'react';
import { BpeModal } from './components/BpeModal';
import { CaseLobby } from './components/CaseLobby';
import { Header } from './components/Header';
import { LoginGate } from './components/LoginGate';
import { PassphraseModal } from './components/PassphraseModal';
import { RailRouteId, Sidebar } from './components/Sidebar';
import { SimulationStepper } from './components/SimulationStepper';
import { VendorSimModal } from './components/VendorSimModal';
import { CoretaxProvider, useCoretax } from './context/CoretaxContext';
import { DashboardPage } from './pages/DashboardPage';
import { DosenDashboardPage } from './pages/DosenDashboardPage';
import { EbupotPage } from './pages/EbupotPage';
import { EfakturPage } from './pages/EfakturPage';
import { PaymentPage } from './pages/PaymentPage';
import { PortalSayaPage } from './pages/PortalSayaPage';
import { SptPage } from './pages/SptPage';
import { CaseStudyPreset, NavPageId, SptReturn } from './types/coretax';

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
  const { student, sandbox, cases, startPresetCase, logoutStudent } = useCoretax();
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [bpeSpt, setBpeSpt] = useState<SptReturn | null>(null);
  const [dosenTab, setDosenTab] = useState<'monitoring' | 'mahasiswa' | 'kasus'>('monitoring');
  const [viewingCaseLobby, setViewingCaseLobby] = useState(false);
  const [focusedCaseId, setFocusedCaseId] = useState<string | null>(null);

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
  const showDosenView = isDosen;
  const showCaseLobby = !showDosenView && (!sandbox || viewingCaseLobby);

  const activeRoute: RailRouteId = showDosenView
    ? dosenTab === 'mahasiswa'
      ? 'dosen-mahasiswa'
      : dosenTab === 'kasus'
      ? 'dosen-kasus'
      : 'dosen'
    : showCaseLobby
    ? 'studi-kasus'
    : activePage;

  const pageTitle = showDosenView
    ? dosenTab === 'mahasiswa'
      ? 'Daftar mahasiswa'
      : dosenTab === 'kasus'
      ? 'Kelola studi kasus'
      : 'Monitoring mahasiswa'
    : showCaseLobby
    ? 'Detail Studi Kasus'
    : PAGE_META[activePage].title;

  const handleSelectRoute = (route: RailRouteId) => {
    if (route === 'dosen') {
      setDosenTab('monitoring');
      return;
    }
    if (route === 'dosen-mahasiswa') {
      setDosenTab('mahasiswa');
      return;
    }
    if (route === 'dosen-kasus') {
      setDosenTab('kasus');
      return;
    }
    if (isDosen) {
      return;
    }
    if (route === 'studi-kasus') {
      setFocusedCaseId(sandbox?.caseId ?? null);
      setViewingCaseLobby(true);
      return;
    }
    if (!sandbox && cases[0]) {
      startPresetCase(cases[0]);
    }
    setViewingCaseLobby(false);
    setActivePage(route);
  };

  const handleSelectCase = (preset: CaseStudyPreset) => {
    if (isDosen) return;
    setFocusedCaseId(preset.id);
    setViewingCaseLobby(true);
  };

  const handleStartPresetFromLobby = (preset: CaseStudyPreset) => {
    setViewingCaseLobby(false);
    setActivePage('dashboard');
    startPresetCase(preset);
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
    <div className="min-h-screen bg-[#F2F1EF] flex flex-col lg:flex-row">
      <Sidebar
        activeRoute={activeRoute}
        hasSandbox={Boolean(sandbox)}
        activeCaseId={sandbox?.caseId}
        cases={cases}
        isDosen={isDosen}
        onSelectRoute={handleSelectRoute}
        onSelectCase={handleSelectCase}
        onLogout={logoutStudent}
      />

      <main className="flex-1 min-w-0 flex flex-col">
        <Header
          pageTitle={pageTitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenVendorModal={() => setVendorModalOpen(true)}
          showSearch={!showDosenView && !showCaseLobby && Boolean(sandbox) && activePage === 'dashboard'}
          showSandboxActions={!showDosenView && !showCaseLobby && Boolean(sandbox)}
        />

        <section key={`${activeRoute}-${sandbox?.caseId ?? 'none'}`} className="p-4 sm:p-6 space-y-5 animate-page-enter">
            {showDosenView ? (
              <DosenDashboardPage subView={dosenTab} />
            ) : showCaseLobby ? (
              <CaseLobby
                focusedCaseId={focusedCaseId}
                activeSandboxCaseId={sandbox?.caseId ?? null}
                onStartPreset={handleStartPresetFromLobby}
                onContinueActive={() => setViewingCaseLobby(false)}
              />
            ) : (
              <>
                <SimulationStepper
                  onNavigate={setActivePage}
                  onOpenCaseDetail={() => {
                    setFocusedCaseId(sandbox?.caseId ?? null);
                    setViewingCaseLobby(true);
                  }}
                />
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
