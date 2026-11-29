import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { calculatePpn, formatRupiah, formatThousands, parseDigits } from '../utils/taxCalculator';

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
      className="fixed inset-0 z-50 bg-[#011E60]/40 flex items-center justify-center p-4 no-print animate-backdrop-enter"
    >
      <div className="card-surface w-full max-w-[400px] p-6 space-y-5 animate-modal-enter">
        <div className="flex items-start justify-between gap-4">
          <h2 id="vendor-modal-title" className="text-lg font-bold text-[#011E60]">
            Simulasi vendor
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-9 h-9 -mt-1 -mr-1 rounded-xl text-[#011E60]/60 hover:bg-[#F2F1EF] cursor-pointer"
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
            type="text"
            inputMode="numeric"
            value={formatThousands(hargaJual)}
            onChange={(e) => setHargaJual(parseDigits(e.target.value))}
            placeholder="Harga jual"
            aria-label="Harga jual"
            required
            className="input-field"
          />

          <div className="tile-surface p-4 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-[#011E60]/60">DPP nilai lain</span>
              <span className="text-[#011E60] font-semibold">{formatRupiah(preview.dppNilaiLain)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#011E60]/60">PPN masukan</span>
              <span className="text-[#6A7FC0] font-bold">{formatRupiah(preview.ppnNominal)}</span>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-1">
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
