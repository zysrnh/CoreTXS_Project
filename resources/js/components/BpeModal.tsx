import React from 'react';
import { X } from 'lucide-react';
import { SptReturn } from '../types/coretax';
import { useCoretax } from '../context/CoretaxContext';
import { formatRupiah } from '../utils/taxCalculator';

interface BpeModalProps {
  spt: SptReturn | null;
  onClose: () => void;
}

export const BpeModal: React.FC<BpeModalProps> = ({ spt, onClose }) => {
  const { student, sandbox } = useCoretax();

  if (!spt || !student || !sandbox) return null;

  const isBadan = spt.jenis === 'PPN_MASA' || sandbox.activeRole === 'BADAN';
  const wpNama = isBadan ? sandbox.profile.namaBadan : sandbox.profile.namaOp;
  const wpNpwp = isBadan ? sandbox.profile.npwpBadan16 : sandbox.profile.npwpOp16;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bpe-modal-title"
      className="fixed inset-0 z-50 bg-[rgba(1,30,96,0.4)] flex items-center justify-center p-4"
    >
      <div className="glass w-full max-w-[600px] max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="bpe-modal-title" className="text-[20px] font-semibold text-navy">
            Bukti penerimaan elektronik
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="no-print inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-sm text-navy hover:bg-paper transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="bg-paper rounded-sm border border-[var(--line)] p-4 md:p-6 space-y-4 text-[15px]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--line)]">
            <span className="font-semibold text-navy">{spt.bpeNomor ?? '-'}</span>
            <span className="text-success font-medium">Dilaporkan</span>
          </div>

          <dl className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[var(--text-muted)]">Wajib pajak</dt>
              <dd className="sm:col-span-2 text-navy font-medium">{wpNama}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[var(--text-muted)]">NPWP</dt>
              <dd className="sm:col-span-2 text-navy">{wpNpwp}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[var(--text-muted)]">Jenis SPT</dt>
              <dd className="sm:col-span-2 text-navy">
                {spt.jenis.replace(/_/g, ' ')} ({spt.masaPajak})
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[var(--text-muted)]">Tanggal lapor</dt>
              <dd className="sm:col-span-2 text-navy">{spt.tanggalLapor ?? '-'}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[var(--text-muted)]">Nominal</dt>
              <dd className="sm:col-span-2 text-navy font-medium">
                {spt.kurangBayar > 0
                  ? `Kurang bayar ${formatRupiah(spt.kurangBayar)} (${spt.metodePelunasan ?? '-'})`
                  : spt.kurangBayar < 0
                  ? `Lebih bayar ${formatRupiah(Math.abs(spt.kurangBayar))}`
                  : 'Nihil'}
              </dd>
            </div>
            {spt.ntpn && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-[var(--text-muted)]">NTPN</dt>
                <dd className="sm:col-span-2 text-navy">{spt.ntpn}</dd>
              </div>
            )}
          </dl>

          <div className="pt-4 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-3 gap-1">
            <span className="text-[var(--text-muted)]">Praktikan</span>
            <span className="sm:col-span-2 text-navy font-medium">
              {student.nama} ({student.nim})
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 no-print">
          <button type="button" onClick={onClose} className="btn-secondary">
            Tutup
          </button>
          <button type="button" onClick={() => window.print()} className="btn-primary">
            Cetak
          </button>
        </div>
      </div>
    </div>
  );
};
