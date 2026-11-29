import React, { useState } from 'react';
import { CustomSelect } from '../components/CustomSelect';
import { useCoretax } from '../context/CoretaxContext';
import { InvoiceCode } from '../types/coretax';
import { calculatePpn, formatRupiah, formatThousands, parseDigits } from '../utils/taxCalculator';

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
  const { sandbox, createOutputInvoice, approveOutputInvoice, toggleInputInvoiceCreditable } =
    useCoretax();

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
      <div className="space-y-6">
        <form onSubmit={handleCreateDraft} className="card-surface p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ef-nama" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                Nama pembeli
              </label>
              <input
                id="ef-nama"
                type="text"
                value={lawanNama}
                onChange={(e) => setLawanNama(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="ef-npwp" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                NPWP pembeli
              </label>
              <input
                id="ef-npwp"
                type="text"
                value={lawanNpwp}
                onChange={(e) => setLawanNpwp(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ef-kode" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                  Kode
                </label>
                <CustomSelect
                  value={kodeTransaksi}
                  onChange={(val) => setKodeTransaksi(val as InvoiceCode)}
                  ariaLabel="Kode"
                  options={[
                    { value: '04', label: '04 - Nilai lain' },
                    { value: '01', label: '01 - Tarif 12%' },
                    { value: '08', label: '08 - Bebas PPN' },
                  ]}
                />
              </div>

              <div>
                <label htmlFor="ef-masa" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                  Masa
                </label>
                <input
                  id="ef-masa"
                  type="text"
                  value={masaPajak}
                  onChange={(e) => setMasaPajak(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="ef-uraian" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                Uraian barang atau jasa
              </label>
              <input
                id="ef-uraian"
                type="text"
                value={uraianBarang}
                onChange={(e) => setUraianBarang(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="ef-harga" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                Harga jual
              </label>
              <input
                id="ef-harga"
                type="text"
                inputMode="numeric"
                value={formatThousands(hargaJual)}
                onChange={(e) => setHargaJual(parseDigits(e.target.value))}
                required
                className="input-field"
              />
            </div>
          </div>

          <div className="tile-surface p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs text-[#011E60]/50">DPP nilai lain</div>
                <div className="text-sm font-bold text-[#011E60]">
                  {formatRupiah(previewPpn.dppNilaiLain)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#011E60]/50">PPN keluaran</div>
                <div className="text-sm font-bold text-[#6A7FC0]">
                  {formatRupiah(previewPpn.ppnNominal)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#011E60]/50">Total disetujui</div>
                <div className="text-sm font-bold text-[#011E60]">
                  {formatRupiah(totalPkApproved)}
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full sm:w-auto">
              Simpan draft
            </button>
          </div>
        </form>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#011E60]">Daftar faktur keluaran</h2>
          {outputList.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#011E60]/50">Belum ada faktur keluaran.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                    <th className="py-3 pr-4">Nomor faktur</th>
                    <th className="py-3 px-3">Pembeli</th>
                    <th className="py-3 px-3">Kode</th>
                    <th className="py-3 px-3 text-right">DPP</th>
                    <th className="py-3 px-3 text-right">PPN</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-[#011E60]/8">
                  {outputList.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#F2F1EF]/50">
                      <td className="py-3 pr-4 font-mono text-xs text-[#011E60] whitespace-nowrap">
                        {inv.nomorFaktur}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#011E60]">{inv.lawanNama}</div>
                        <div className="text-xs text-[#011E60]/50">{inv.uraianBarang}</div>
                      </td>
                      <td className="py-3 px-3 text-[#011E60]/80">{inv.kodeTransaksi}</td>
                      <td className="py-3 px-3 text-right text-[#011E60]/60">
                        {formatRupiah(inv.dppNilaiLain)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-[#011E60]">
                        {formatRupiah(inv.ppnNominal)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            inv.status === 'APPROVED'
                              ? 'bg-emerald-50 text-[#1E7A4C]'
                              : 'bg-[#6A7FC0]/15 text-[#011E60]'
                          }`}
                        >
                          {inv.status === 'APPROVED' ? 'Disetujui' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        {inv.status === 'DRAFT' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onRequestPassphrase(
                                'Sahkan faktur',
                                `${inv.lawanNama} (${formatRupiah(inv.ppnNominal)})`,
                                () => approveOutputInvoice(inv.id)
                              )
                            }
                            className="btn-secondary"
                          >
                            Sahkan
                          </button>
                        ) : (
                          <span className="text-xs text-[#011E60]/50">Terposting</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  const inputList = sandbox.invoices.filter((i) => i.direction === 'MASUKAN');
  const totalPmCredit = inputList
    .filter((i) => i.dikreditkan)
    .reduce((s, i) => s + i.ppnNominal, 0);

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[#011E60]/50">Total dikreditkan</div>
          <div className="text-xl font-bold text-[#011E60] mt-1">{formatRupiah(totalPmCredit)}</div>
        </div>
        <button type="button" onClick={onOpenVendorModal} className="btn-primary">
          Simulasi vendor
        </button>
      </div>

      <div className="card-surface p-6">
        {inputList.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-[#011E60]/50">Belum ada faktur pajak masukan.</p>
            <button type="button" onClick={onOpenVendorModal} className="btn-secondary">
              Simulasi vendor
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                  <th className="py-3 pr-4">Nomor faktur</th>
                  <th className="py-3 px-3">Penjual</th>
                  <th className="py-3 px-3">Masa</th>
                  <th className="py-3 px-3 text-right">DPP</th>
                  <th className="py-3 px-3 text-right">PPN</th>
                  <th className="py-3 pl-3 text-right">Pengkreditan</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {inputList.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4 font-mono text-xs text-[#011E60] whitespace-nowrap">
                      {inv.nomorFaktur}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#011E60]">{inv.lawanNama}</div>
                      <div className="text-xs text-[#011E60]/50">{inv.uraianBarang}</div>
                    </td>
                    <td className="py-3 px-3 text-[#011E60]/60">{inv.masaPajak}</td>
                    <td className="py-3 px-3 text-right text-[#011E60]/60">
                      {formatRupiah(inv.dppNilaiLain)}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-[#011E60]">
                      {formatRupiah(inv.ppnNominal)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleInputInvoiceCreditable(inv.id)}
                        className="btn-secondary"
                      >
                        <span className={inv.dikreditkan ? 'text-[#1E7A4C]' : 'text-[#011E60]/50'}>
                          {inv.dikreditkan ? 'Dikreditkan' : 'Tidak dikreditkan'}
                        </span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
