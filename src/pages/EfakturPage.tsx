import React, { useState } from 'react';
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
        <form onSubmit={handleCreateDraft} className="glass p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ef-nama" className="block text-[13px] text-[var(--text-muted)] mb-2">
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
              <label htmlFor="ef-npwp" className="block text-[13px] text-[var(--text-muted)] mb-2">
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
                <label htmlFor="ef-kode" className="block text-[13px] text-[var(--text-muted)] mb-2">
                  Kode
                </label>
                <select
                  id="ef-kode"
                  value={kodeTransaksi}
                  onChange={(e) => setKodeTransaksi(e.target.value as InvoiceCode)}
                  className="input-field"
                >
                  <option value="04">04 - Nilai lain</option>
                  <option value="01">01 - Tarif 12%</option>
                  <option value="08">08 - Bebas PPN</option>
                </select>
              </div>

              <div>
                <label htmlFor="ef-masa" className="block text-[13px] text-[var(--text-muted)] mb-2">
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
              <label htmlFor="ef-uraian" className="block text-[13px] text-[var(--text-muted)] mb-2">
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
              <label htmlFor="ef-harga" className="block text-[13px] text-[var(--text-muted)] mb-2">
                Harga jual
              </label>
              <input
                id="ef-harga"
                type="number"
                min={1000}
                step={1000000}
                value={hargaJual}
                onChange={(e) => setHargaJual(e.target.value)}
                required
                className="input-field"
              />
            </div>
          </div>

          <div className="p-4 rounded-sm bg-paper border border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-[13px] text-[var(--text-muted)]">DPP nilai lain</div>
                <div className="text-[15px] font-semibold text-navy">
                  {formatRupiah(previewPpn.dppNilaiLain)}
                </div>
              </div>
              <div>
                <div className="text-[13px] text-[var(--text-muted)]">PPN keluaran</div>
                <div className="text-[15px] font-semibold text-navy">
                  {formatRupiah(previewPpn.ppnNominal)}
                </div>
              </div>
              <div>
                <div className="text-[13px] text-[var(--text-muted)]">Total disetujui</div>
                <div className="text-[15px] font-semibold text-navy">
                  {formatRupiah(totalPkApproved)}
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full sm:w-auto px-6">
              Simpan
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <h2 className="text-[20px] font-semibold text-navy">Daftar faktur</h2>
          <div className="glass p-6 md:p-8">
            {outputList.length === 0 ? (
              <div className="py-6 text-center space-y-4">
                <p className="text-[15px] text-[var(--text-muted)]">
                  Belum ada faktur keluaran.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                      <th className="py-3 pr-4">Nomor faktur</th>
                      <th className="py-3 px-3">Pembeli</th>
                      <th className="py-3 px-3">Kode</th>
                      <th className="py-3 px-3 text-right">DPP</th>
                      <th className="py-3 px-3 text-right">PPN</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 pl-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="text-[15px]">
                    {outputList.map((inv) => (
                      <tr key={inv.id} className="border-b border-[var(--line)] last:border-b-0">
                        <td className="py-3 pr-4 text-navy whitespace-nowrap">{inv.nomorFaktur}</td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-navy">{inv.lawanNama}</div>
                          <div className="text-[13px] text-[var(--text-muted)]">{inv.uraianBarang}</div>
                        </td>
                        <td className="py-3 px-3 text-navy">{inv.kodeTransaksi}</td>
                        <td className="py-3 px-3 text-right text-[var(--text-muted)]">
                          {formatRupiah(inv.dppNilaiLain)}
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-navy">
                          {formatRupiah(inv.ppnNominal)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={
                              inv.status === 'APPROVED'
                                ? 'text-success font-medium'
                                : 'text-navy font-medium'
                            }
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
                            <span className="text-[13px] text-[var(--text-muted)]">Terposting</span>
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
      </div>
    );
  }

  const inputList = sandbox.invoices.filter((i) => i.direction === 'MASUKAN');
  const totalPmCredit = inputList
    .filter((i) => i.dikreditkan)
    .reduce((s, i) => s + i.ppnNominal, 0);

  return (
    <div className="space-y-6">
      <div className="glass p-6 md:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[15px] text-[var(--text-muted)]">Total dikreditkan</div>
          <div className="text-[20px] font-semibold text-navy mt-1">
            {formatRupiah(totalPmCredit)}
          </div>
        </div>
        <button type="button" onClick={onOpenVendorModal} className="btn-primary">
          Simulasi vendor
        </button>
      </div>

      <div className="glass p-6 md:p-8">
        {inputList.length === 0 ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-[15px] text-[var(--text-muted)]">
              Belum ada faktur pajak masukan.
            </p>
            <button type="button" onClick={onOpenVendorModal} className="btn-secondary">
              Simulasi vendor
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                  <th className="py-3 pr-4">Nomor faktur</th>
                  <th className="py-3 px-3">Penjual</th>
                  <th className="py-3 px-3">Masa</th>
                  <th className="py-3 px-3 text-right">DPP</th>
                  <th className="py-3 px-3 text-right">PPN</th>
                  <th className="py-3 pl-3 text-right">Pengkreditan</th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {inputList.map((inv) => (
                  <tr key={inv.id} className="border-b border-[var(--line)] last:border-b-0">
                    <td className="py-3 pr-4 text-navy whitespace-nowrap">{inv.nomorFaktur}</td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-navy">{inv.lawanNama}</div>
                      <div className="text-[13px] text-[var(--text-muted)]">{inv.uraianBarang}</div>
                    </td>
                    <td className="py-3 px-3 text-[var(--text-muted)]">{inv.masaPajak}</td>
                    <td className="py-3 px-3 text-right text-[var(--text-muted)]">
                      {formatRupiah(inv.dppNilaiLain)}
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-navy">
                      {formatRupiah(inv.ppnNominal)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleInputInvoiceCreditable(inv.id)}
                        className="btn-secondary"
                      >
                        <span className={inv.dikreditkan ? 'text-success' : 'text-[var(--text-muted)]'}>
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
