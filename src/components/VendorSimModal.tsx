import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 bg-[#142143]/50 flex items-center justify-center p-4 no-print">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg">
        <div className="bg-[#1A5D94] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold">Simulasi Lawan Transaksi (Vendor)</h3>
            <p className="text-[11px] text-sky-100">
              Kirim e-Faktur Kode 04 agar muncul otomatis di Prepopulated Pajak Masukan
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-sky-100 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Vendor / Penjual (PKP)</label>
            <input
              type="text"
              value={vendorNama}
              onChange={(e) => setVendorNama(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Uraian Barang / Jasa</label>
            <input
              type="text"
              value={uraian}
              onChange={(e) => setUraian(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Harga Jual / Nilai Transaksi (Rp)</label>
            <input
              type="number"
              min={100000}
              step={500000}
              value={hargaJual}
              onChange={(e) => setHargaJual(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#F4F5F7] border border-slate-200 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">DPP Nilai Lain (11/12)</span>
              <span className="font-semibold text-[#142143]">{formatRupiah(preview.dppNilaiLain)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">PPN Masukan (12% × DPP Nilai Lain)</span>
              <span className="font-extrabold text-[#1A5D94]">{formatRupiah(preview.ppnNominal)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-[#F4F5F7] text-slate-700 font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Kirim ke Prepopulated
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
