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
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
    >
      <div className="card-surface w-full max-w-[600px] max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h2 id="bpe-modal-title" className="text-lg font-bold text-slate-900">
            Bukti penerimaan elektronik
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="no-print inline-flex items-center justify-center w-9 h-9 -mt-1 -mr-1 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="tile-surface p-5 space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <span className="font-mono font-semibold text-slate-900">{spt.bpeNomor ?? '-'}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#1E7A4C] text-xs font-semibold">
              Dilaporkan
            </span>
          </div>

          <dl className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-slate-500">Wajib pajak</dt>
              <dd className="sm:col-span-2 text-slate-900 font-semibold">{wpNama}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-slate-500">NPWP</dt>
              <dd className="sm:col-span-2 font-mono text-slate-900">{wpNpwp}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-slate-500">Jenis SPT</dt>
              <dd className="sm:col-span-2 text-slate-900">
                {spt.jenis.replace(/_/g, ' ')} ({spt.masaPajak})
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-slate-500">Tanggal lapor</dt>
              <dd className="sm:col-span-2 text-slate-900">{spt.tanggalLapor ?? '-'}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-slate-500">Nominal</dt>
              <dd className="sm:col-span-2 text-slate-900 font-semibold">
                {spt.kurangBayar > 0
                  ? `Kurang bayar ${formatRupiah(spt.kurangBayar)} (${spt.metodePelunasan ?? '-'})`
                  : spt.kurangBayar < 0
                  ? `Lebih bayar ${formatRupiah(Math.abs(spt.kurangBayar))}`
                  : 'Nihil'}
              </dd>
            </div>
            {spt.ntpn && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">NTPN</dt>
                <dd className="sm:col-span-2 font-mono text-slate-900">{spt.ntpn}</dd>
              </div>
            )}
          </dl>

          <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-1">
            <span className="text-slate-500">Praktikan</span>
            <span className="sm:col-span-2 text-slate-900 font-semibold">
              {student.nama} ({student.nim})
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 no-print">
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
