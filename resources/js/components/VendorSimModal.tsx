import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { calculatePpn, formatRupiah } from '../utils/taxCalculator';

interface VendorSimModalProps {
  open: boolean;
  onClose: () => void;
}

export const VendorSimModal: React.FC<VendorSimModalProps> = ({ open, onClose }) => {
  const { simulateVendorPrepopulatedInvoice } = useCoretax();
  const [vendorNama, setVendorNama] = useState('PT Mitra Logistik Nasional');
  const [uraian, setUraian] = useState('Pengadaan Perangkat Jaringan & Jasa Instalasi');
  const [hargaJual, setHargaJual] = useState('30000000');

  if (!open) return null;

  const preview = calculatePpn(Number(hargaJual) || 0, '04');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    simulateVendorPrepopulatedInvoice({
      vendorNama,
      uraian,
      hargaJual: Number(hargaJual) || 0,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-modal-title"
      className="fixed inset-0 z-50 bg-[rgba(1,30,96,0.4)] flex items-center justify-center p-4 no-print"
    >
      <div className="glass w-full max-w-[400px] p-6 md:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="vendor-modal-title" className="text-[20px] font-semibold text-navy">
            Simulasi vendor
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-sm text-navy hover:bg-paper transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={vendorNama}
            onChange={(e) => setVendorNama(e.target.value)}
            placeholder="Nama penjual"
            aria-label="Nama penjual"
            required
            className="input-field"
          />

          <input
            type="text"
            value={uraian}
            onChange={(e) => setUraian(e.target.value)}
            placeholder="Uraian barang atau jasa"
            aria-label="Uraian barang atau jasa"
            required
            className="input-field"
          />

          <input
            type="number"
            min={100000}
            step={500000}
            value={hargaJual}
            onChange={(e) => setHargaJual(e.target.value)}
            placeholder="Harga jual"
            aria-label="Harga jual"
            required
            className="input-field"
          />

          <div className="p-4 rounded-sm bg-paper border border-[var(--line)] space-y-2 text-[15px]">
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">DPP nilai lain</span>
              <span className="text-navy font-medium">{formatRupiah(preview.dppNilaiLain)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">PPN masukan</span>
              <span className="text-navy font-semibold">{formatRupiah(preview.ppnNominal)}</span>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Kirim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
