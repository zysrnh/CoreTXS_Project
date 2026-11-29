import React, { useState } from 'react';
import { CheckCircle2, Plus, Send, ShieldCheck } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { InvoiceCode } from '../types/coretax';
import { calculatePpn, formatRupiah } from '../utils/taxCalculator';

interface EfakturPageProps {
  subView: 'keluaran' | 'masukan';
  onRequestPassphrase: (title: string, desc: string, onVerified: () => void) => void;
  onOpenVendorModal: () => void;
}

export const EfakturPage: React.FC<EfakturPageProps> = ({
  subView,
  onRequestPassphrase,
  onOpenVendorModal,
}) => {
  const { sandbox, createOutputInvoice, approveOutputInvoice, toggleInputInvoiceCreditable } = useCoretax();

  const [lawanNama, setLawanNama] = useState('PT Karya Abadi Sentosa');
  const [lawanNpwp, setLawanNpwp] = useState('0512345678901000');
  const [kodeTransaksi, setKodeTransaksi] = useState<InvoiceCode>('04');
  const [uraianBarang, setUraianBarang] = useState('Jasa Pengembangan Sistem & Lisensi ERP');
  const [hargaJual, setHargaJual] = useState('100000000');
  const [masaPajak, setMasaPajak] = useState('11-2026');

  if (!sandbox) return null;

  const previewPpn = calculatePpn(Number(hargaJual) || 0, kodeTransaksi);

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    createOutputInvoice({
      lawanNama,
      lawanNpwp,
      kodeTransaksi,
      uraianBarang,
      hargaJual: Number(hargaJual) || 0,
      masaPajak,
    });
  };

  if (subView === 'keluaran') {
    const outputList = sandbox.invoices.filter((i) => i.direction === 'KELUARAN');
    const totalPkApproved = outputList
      .filter((i) => i.status === 'APPROVED')
      .reduce((s, i) => s + i.ppnNominal, 0);

    return (
      <div className="space-y-5">
        {/* Form Create e-Faktur Keluaran */}
        <form onSubmit={handleCreateDraft} className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-extrabold text-[#142143]">Buat e-Faktur Pajak Keluaran (PMK 131/2024)</h2>
              <p className="text-xs text-slate-500">
                Nomor Faktur 17 digit digenerate otomatis saat Approval tanpa permintaan NSFP e-Nofa (PER-11/PJ/2025).
              </p>
            </div>
            <span className="text-xs font-extrabold bg-[#F4F5F7] text-[#1A5D94] px-3 py-1 rounded-full">
              Total PK Approved: {formatRupiah(totalPkApproved)}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Pembeli / Lawan Transaksi</label>
              <input
                type="text"
                value={lawanNama}
                onChange={(e) => setLawanNama(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">NPWP 16 Digit Pembeli</label>
              <input
                type="text"
                value={lawanNpwp}
                onChange={(e) => setLawanNpwp(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-mono text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Kode Transaksi & Masa Pajak</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={kodeTransaksi}
                  onChange={(e) => setKodeTransaksi(e.target.value as InvoiceCode)}
                  className="px-3 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143]"
                >
                  <option value="04">04 — DPP Nilai Lain (Non-Mewah)</option>
                  <option value="01">01 — Tarif Penuh 12% (Mewah)</option>
                  <option value="08">08 — Dibebaskan PPN (0%)</option>
                </select>
                <input
                  type="text"
                  value={masaPajak}
                  onChange={(e) => setMasaPajak(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143]"
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Uraian Barang / Jasa Kena Pajak</label>
              <input
                type="text"
                value={uraianBarang}
                onChange={(e) => setUraianBarang(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Harga Jual (Rp)</label>
              <input
                type="number"
                min={1000}
                step={1000000}
                value={hargaJual}
                onChange={(e) => setHargaJual(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-extrabold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
              />
            </div>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-[#F4F5F7] flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="text-slate-500 block text-[11px]">DPP Nilai Lain</span>
                <span className="font-bold text-[#142143]">{formatRupiah(previewPpn.dppNilaiLain)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">PPN Keluaran</span>
                <span className="font-extrabold text-[#1A5D94] text-sm">{formatRupiah(previewPpn.ppnNominal)}</span>
              </div>
              <div className="text-[11px] text-slate-500 max-w-xs">{previewPpn.keterangan}</div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Simpan Draft e-Faktur
            </button>
          </div>
        </form>

        {/* Table Faktur Keluaran */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="text-sm font-extrabold text-[#142143] mb-3">Daftar Faktur Pajak Keluaran</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="py-2.5 px-3">Nomor Faktur (17 Digit)</th>
                  <th className="py-2.5 px-3">Pembeli</th>
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3 text-right">DPP Nilai Lain</th>
                  <th className="py-2.5 px-3 text-right">PPN</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {outputList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Belum ada Faktur Keluaran. Buat draft di form atas lalu Approve dengan Passphrase.
                    </td>
                  </tr>
                ) : (
                  outputList.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#F4F5F7]">
                      <td className="py-3 px-3 font-mono text-[11px] font-bold text-[#142143]">{inv.nomorFaktur}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#142143]">{inv.lawanNama}</div>
                        <div className="text-[11px] text-slate-400">{inv.uraianBarang}</div>
                      </td>
                      <td className="py-3 px-3 font-bold text-[#1A5D94]">{inv.kodeTransaksi}</td>
                      <td className="py-3 px-3 text-right text-slate-600">{formatRupiah(inv.dppNilaiLain)}</td>
                      <td className="py-3 px-3 text-right font-extrabold text-[#142143]">{formatRupiah(inv.ppnNominal)}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            inv.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              inv.status === 'APPROVED' ? 'bg-emerald-600' : 'bg-[#FFAF00]'
                            }`}
                          />
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {inv.status === 'DRAFT' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onRequestPassphrase(
                                'Approve Faktur Pajak Keluaran',
                                `Mengesahkan faktur untuk ${inv.lawanNama} (PPN ${formatRupiah(
                                  inv.ppnNominal
                                )}) dan menerbitkan Nomor Faktur 17 digit otomatis.`,
                                () => approveOutputInvoice(inv.id)
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFAF00] hover:bg-[#D99300] text-[#142143] font-extrabold text-[11px] cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Upload & Sign
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Terposting SPT
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // SubView: Pajak Masukan (Prepopulated)
  const inputList = sandbox.invoices.filter((i) => i.direction === 'MASUKAN');
  const totalPmCredit = inputList.filter((i) => i.dikreditkan).reduce((s, i) => s + i.ppnNominal, 0);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-extrabold text-[#142143]">Pajak Masukan (Prepopulated Otomatis)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Faktur dari lawan transaksi muncul otomatis tanpa input ulang. Pilih status pengkreditan untuk SPT Masa PPN.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right bg-[#F4F5F7] px-3.5 py-1.5 rounded-xl">
            <div className="text-[10px] text-slate-500">Total PM Dikreditkan</div>
            <div className="text-sm font-extrabold text-[#1A5D94]">{formatRupiah(totalPmCredit)}</div>
          </div>
          <button
            type="button"
            onClick={onOpenVendorModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1A5D94] hover:bg-[#144975] text-white text-xs font-bold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Simulasi Vendor Kirim Faktur
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <th className="py-2.5 px-3">Nomor Faktur (17 Digit)</th>
              <th className="py-2.5 px-3">Vendor / Penjual</th>
              <th className="py-2.5 px-3">Masa</th>
              <th className="py-2.5 px-3 text-right">DPP Nilai Lain</th>
              <th className="py-2.5 px-3 text-right">PPN Masukan</th>
              <th className="py-2.5 px-3 text-right">Status Pengkreditan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inputList.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Belum ada Faktur Masukan. Klik tombol "Simulasi Vendor Kirim Faktur" untuk mengetes fitur Prepopulated.
                </td>
              </tr>
            ) : (
              inputList.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#F4F5F7]">
                  <td className="py-3 px-3 font-mono text-[11px] font-bold text-[#142143]">{inv.nomorFaktur}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-[#142143]">{inv.lawanNama}</div>
                    <div className="text-[11px] text-slate-400">{inv.uraianBarang}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-500">{inv.masaPajak}</td>
                  <td className="py-3 px-3 text-right text-slate-600">{formatRupiah(inv.dppNilaiLain)}</td>
                  <td className="py-3 px-3 text-right font-extrabold text-[#1A5D94]">{formatRupiah(inv.ppnNominal)}</td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleInputInvoiceCreditable(inv.id)}
                      className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                        inv.dikreditkan
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {inv.dikreditkan ? 'Dikreditkan (Masuk SPT)' : 'Tidak Dikreditkan'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
