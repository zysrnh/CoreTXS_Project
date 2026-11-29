import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { NavPageId } from '../types/coretax';

interface SimulationStepperProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  onOpenCaseDetail?: () => void;
}

const MODULE_TABS: { id: NavPageId; label: string }[] = [
  { id: 'dashboard', label: 'Beranda' },
  { id: 'portal-profil', label: 'Profil pajak' },
  { id: 'portal-ledger', label: 'Buku besar' },
  { id: 'efaktur-keluaran', label: 'Faktur keluaran' },
  { id: 'efaktur-masukan', label: 'Pajak masukan' },
  { id: 'ebupot-pph21', label: 'Bukti potong 21' },
  { id: 'ebupot-unifikasi', label: 'PPh unifikasi' },
  { id: 'spt', label: 'Pelaporan SPT' },
  { id: 'pembayaran', label: 'Pembayaran' },
];

export const SimulationStepper: React.FC<SimulationStepperProps> = ({
  activePage,
  onNavigate,
}) => {
  const { sandbox, cases } = useCoretax();
  if (!sandbox) return null;

  const activePreset = cases.find((c) => c.id === sandbox.caseId);

  const hasDeposit =
    sandbox.depositBalance > 0 ||
    sandbox.ledger.some((l) => l.kategori === 'DEPOSIT' && l.kredit > 0);
  const hasDocs =
    sandbox.invoices.some((i) => i.direction === 'KELUARAN' && i.status === 'APPROVED') ||
    sandbox.bupots.some((b) => b.status === 'TERBIT');
  const hasConcept = sandbox.spts.length > 0;
  const hasPosted = sandbox.spts.some((s) => s.posted || s.status !== 'KONSEP');
  const reported = sandbox.spts.some((s) => s.status === 'DILAPORKAN');
  const paid = reported || sandbox.billings.some((b) => b.status === 'LUNAS');
  const hasBpe = sandbox.spts.some((s) => s.status === 'DILAPORKAN' && Boolean(s.bpeNomor));

  const docRoute: NavPageId = sandbox.activeRole === 'BADAN' ? 'efaktur-keluaran' : 'ebupot-pph21';

  const steps: { number: number; short: string; title: string; done: boolean; route: NavPageId }[] =
    [
      {
        number: 1,
        short: 'Deposit',
        title: 'Isi saldo deposit pajak',
        done: hasDeposit,
        route: 'pembayaran',
      },
      {
        number: 2,
        short: 'Faktur / Bupot',
        title: 'Terbitkan faktur keluaran atau bukti potong',
        done: hasDocs,
        route: docRoute,
      },
      {
        number: 3,
        short: 'Konsep SPT',
        title: 'Buat konsep SPT',
        done: hasConcept,
        route: 'spt',
      },
      {
        number: 4,
        short: 'Posting SPT',
        title: 'Posting data prepopulated ke SPT',
        done: hasPosted,
        route: 'spt',
      },
      {
        number: 5,
        short: 'Pembayaran',
        title: 'Bayar tagihan via deposit / billing',
        done: paid,
        route: 'spt',
      },
      {
        number: 6,
        short: 'Lapor & BPE',
        title: 'Lapor SPT dan terbitkan BPE',
        done: hasBpe,
        route: 'spt',
      },
    ];

  const doneCount = steps.filter((s) => s.done).length;
  const percent = Math.round((doneCount / steps.length) * 100);
  const currentStep = steps.find((s) => !s.done) ?? null;

  return (
    <div className="card-surface p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
              currentStep
                ? 'bg-[#011E60] text-white'
                : 'bg-emerald-50 text-[#1E7A4C]'
            }`}
          >
            {currentStep ? `Step ${currentStep.number} dari ${steps.length}` : 'Selesai · 6/6'}
          </span>
          <span className="text-sm font-semibold text-[#011E60]">
            {currentStep ? currentStep.title : 'Seluruh langkah simulasi selesai dan BPE terbit'}
          </span>
          <span className="text-xs font-semibold text-[#6A7FC0]">({percent}%)</span>
          {sandbox.profile.durationLimitMinutes && sandbox.profile.durationLimitMinutes > 0 ? (
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F7B700]/20 text-[#011E60]">
              Batas waktu: {sandbox.profile.durationLimitMinutes} menit
            </span>
          ) : null}
        </div>

        <div className="text-xs text-[#011E60]/60">
          Passphrase:{' '}
          <code className="font-semibold text-[#011E60]">{sandbox.profile.passphrase}</code>
        </div>
      </div>

      {activePreset?.deskripsi && (
        <div className="px-3.5 py-2.5 rounded-xl bg-[#F2F1EF]/75 text-xs text-[#011E60]/80 leading-relaxed">
          <span className="font-semibold text-[#011E60]">Soal: </span>
          {activePreset.deskripsi}
        </div>
      )}

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-[#011E60]/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            percent === 100 ? 'bg-[#1E7A4C]' : 'bg-[#011E60]'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* 6 Clickable Step Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {steps.map((step) => {
          const isCurrent = currentStep?.number === step.number;
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => onNavigate(step.route)}
              className={`px-2.5 py-2 rounded-xl text-left text-xs transition-all duration-150 flex items-center gap-2 cursor-pointer border ${
                step.done
                  ? 'bg-emerald-50/70 border-emerald-200 text-[#1E7A4C] font-semibold'
                  : isCurrent
                  ? 'bg-[#011E60] border-[#011E60] text-white font-semibold'
                  : 'bg-[#F2F1EF]/65 border-[#011E60]/10 text-[#011E60]/65 hover:bg-[#F2F1EF]'
              }`}
            >
              {step.done ? (
                <CheckCircle2 size={14} className="shrink-0" />
              ) : (
                <span
                  className={`w-4 h-4 rounded-full text-[10px] font-bold inline-flex items-center justify-center shrink-0 ${
                    isCurrent ? 'bg-[#F7B700] text-[#011E60]' : 'bg-[#011E60]/12 text-[#011E60]/70'
                  }`}
                >
                  {step.number}
                </span>
              )}
              <span className="truncate">{step.short}</span>
            </button>
          );
        })}
      </div>

      {/* Bar Tab Modul Simulasi */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#011E60]/10">
        {MODULE_TABS.map((tab) => {
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#011E60] text-white font-semibold'
                  : 'bg-[#F2F1EF]/70 text-[#011E60]/75 hover:bg-[#F2F1EF] hover:text-[#011E60]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
