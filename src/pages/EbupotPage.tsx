import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus } from '../types/coretax';
import {
  calculatePph21AnnualUuHpp,
  calculatePph21Ter,
  formatRupiah,
} from '../utils/taxCalculator';

interface EbupotPageProps {
  subView: 'pph21' | 'unifikasi';
  onRequestPassphrase: (title: string, desc: string, onVerified: () => void) => void;
}

const PTKP_OPTS: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

export const EbupotPage: React.FC<EbupotPageProps> = ({ subView, onRequestPassphrase }) => {
  const { sandbox, createBupot } = useCoretax();

  const [mode21, setMode21] = useState<'TER' | 'TAHUNAN'>('TER');
  const [namaPegawai, setNamaPegawai] = useState('Hendra Kusuma');
  const [npwpPegawai, setNpwpPegawai] = useState('3273051908880004');
  const [ptkp, setPtkp] = useState<PtkpStatus>('K/3');
  const [penghasilanInput, setPenghasilanInput] = useState('25000000');

  const [jenisUnif, setJenisUnif] = useState<'PPH23' | 'PPH4_AYAT2'>('PPH23');
  const [namaVendor, setNamaVendor] = useState('CV Konsultan Teknologi Bandung');
  const [npwpVendor, setNpwpVendor] = useState('0612345678901000');
  const [brutoUnif, setBrutoUnif] = useState('50000000');
  const [rateUnif, setRateUnif] = useState('2');
  const [uraianUnif, setUraianUnif] = useState('Jasa Konsultasi & Pemeliharaan Server');

  if (!sandbox) return null;

  const terPreview = calculatePph21Ter(Number(penghasilanInput) || 0, ptkp);
  const annualPreview = calculatePph21AnnualUuHpp(Number(penghasilanInput) || 0, ptkp);

  if (subView === 'pph21') {
    const pph21List = sandbox.bupots.filter(
      (b) => b.category === 'PPH21_TER' || b.category === 'PPH21_TAHUNAN'
    );

    const handleSubmit21 = (e: React.FormEvent) => {
      e.preventDefault();
      const amount = Number(penghasilanInput) || 0;
      const taxDue = mode21 === 'TER' ? terPreview.pphTerutang : annualPreview.pphSetahun;
      onRequestPassphrase(
        'Terbitkan bukti potong',
        `${namaPegawai} (${formatRupiah(taxDue)})`,
        () =>
          createBupot({
            category: mode21 === 'TER' ? 'PPH21_TER' : 'PPH21_TAHUNAN',
            penerimaNama: namaPegawai,
            penerimaNpwp: npwpPegawai,
            ptkpStatus: ptkp,
            penghasilanBruto: amount,
            masaPajak: mode21 === 'TER' ? '11-2026' : '12-2026',
            uraian:
              mode21 === 'TER'
                ? `TER kategori ${terPreview.kategori} (${terPreview.tarifPersen}%)`
                : `Tahunan pasal 17 (${ptkp})`,
          })
      );
    };

    return (
      <div className="space-y-6">
        <div className="glass p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode21('TER');
                setPenghasilanInput('25000000');
              }}
              className={`min-h-[44px] px-4 rounded-sm text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                mode21 === 'TER'
                  ? 'bg-paper text-navy font-semibold border border-navy'
                  : 'bg-transparent text-[var(--text-muted)] border border-[var(--line)]'
              }`}
            >
              Bulanan TER
            </button>
            <button
              type="button"
              onClick={() => {
                setMode21('TAHUNAN');
                setPenghasilanInput('750000000');
              }}
              className={`min-h-[44px] px-4 rounded-sm text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                mode21 === 'TAHUNAN'
                  ? 'bg-paper text-navy font-semibold border border-navy'
                  : 'bg-transparent text-[var(--text-muted)] border border-[var(--line)]'
              }`}
            >
              Tahunan pasal 17
            </button>
          </div>

          <form onSubmit={handleSubmit21} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="bp-nama" className="block text-[13px] text-[var(--text-muted)] mb-2">
                  Nama penerima
                </label>
                <input
                  id="bp-nama"
                  type="text"
                  value={namaPegawai}
                  onChange={(e) => setNamaPegawai(e.target.value)}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="bp-npwp" className="block text-[13px] text-[var(--text-muted)] mb-2">
                  NPWP
                </label>
                <input
                  id="bp-npwp"
                  type="text"
                  value={npwpPegawai}
                  onChange={(e) => setNpwpPegawai(e.target.value)}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="bp-ptkp" className="block text-[13px] text-[var(--text-muted)] mb-2">
                  Status PTKP
                </label>
                <select
                  id="bp-ptkp"
                  value={ptkp}
                  onChange={(e) => setPtkp(e.target.value as PtkpStatus)}
                  className="input-field"
                >
                  {PTKP_OPTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bp-bruto" className="block text-[13px] text-[var(--text-muted)] mb-2">
                  {mode21 === 'TER' ? 'Bruto bulanan' : 'Neto setahun'}
                </label>
                <input
                  id="bp-bruto"
                  type="number"
                  min={0}
                  step={1000000}
                  value={penghasilanInput}
                  onChange={(e) => setPenghasilanInput(e.target.value)}
                  required
                  className="input-field"
                />
              </div>
            </div>

            {mode21 === 'TER' ? (
              <div className="p-4 rounded-sm bg-paper border border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <div className="text-[13px] text-[var(--text-muted)]">Kategori TER</div>
                    <div className="text-[15px] font-semibold text-navy">
                      Kategori {terPreview.kategori}
                    </div>
                  </div>
                  <div>
                    <div className="text-[13px] text-[var(--text-muted)]">Tarif</div>
                    <div className="text-[15px] font-semibold text-navy">
                      {terPreview.tarifPersen}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[13px] text-[var(--text-muted)]">PPh 21 terutang</div>
                    <div className="text-[15px] font-semibold text-navy">
                      {formatRupiah(terPreview.pphTerutang)}
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full sm:w-auto px-6">
                  Terbitkan
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                    <div className="text-[13px] text-[var(--text-muted)]">PTKP ({ptkp})</div>
                    <div className="text-[15px] font-semibold text-navy mt-1">
                      {formatRupiah(annualPreview.ptkpNominal)}
                    </div>
                  </div>
                  <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                    <div className="text-[13px] text-[var(--text-muted)]">PKP setahun</div>
                    <div className="text-[15px] font-semibold text-navy mt-1">
                      {formatRupiah(annualPreview.pkpNominal)}
                    </div>
                  </div>
                  <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                    <div className="text-[13px] text-[var(--text-muted)]">PPh 21 setahun</div>
                    <div className="text-[15px] font-semibold text-navy mt-1">
                      {formatRupiah(annualPreview.pphSetahun)}
                    </div>
                  </div>
                  <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                    <div className="text-[13px] text-[var(--text-muted)]">Estimasi per bulan</div>
                    <div className="text-[15px] font-semibold text-navy mt-1">
                      {formatRupiah(annualPreview.estimasiPerBulan)}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-sm bg-paper border border-[var(--line)] overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                        <th className="py-2 pr-4">Lapisan tarif</th>
                        <th className="py-2 px-3 text-right">PKP</th>
                        <th className="py-2 px-3 text-right">Tarif</th>
                        <th className="py-2 pl-3 text-right">PPh</th>
                      </tr>
                    </thead>
                    <tbody className="text-[15px]">
                      {annualPreview.layers.map((ly) => (
                        <tr key={ly.label} className="border-b border-[var(--line)] last:border-b-0">
                          <td className="py-2 pr-4 text-navy">{ly.label}</td>
                          <td className="py-2 px-3 text-right text-[var(--text-muted)]">
                            {formatRupiah(ly.taxableSlice)}
                          </td>
                          <td className="py-2 px-3 text-right text-navy">
                            {Math.round(ly.rate * 100)}%
                          </td>
                          <td className="py-2 pl-3 text-right font-medium text-navy">
                            {formatRupiah(ly.taxAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <button type="submit" className="btn-primary w-full sm:w-auto px-6">
                    Terbitkan
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="space-y-3">
          <h2 className="text-[20px] font-semibold text-navy">Daftar bukti potong</h2>
          <div className="glass p-6 md:p-8">
            {pph21List.length === 0 ? (
              <p className="py-6 text-center text-[15px] text-[var(--text-muted)]">
                Belum ada bukti potong PPh 21.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                      <th className="py-3 pr-4">Nomor</th>
                      <th className="py-3 px-3">Penerima</th>
                      <th className="py-3 px-3">Skema</th>
                      <th className="py-3 px-3 text-right">Bruto</th>
                      <th className="py-3 px-3 text-right">Tarif</th>
                      <th className="py-3 pl-3 text-right">PPh</th>
                    </tr>
                  </thead>
                  <tbody className="text-[15px]">
                    {pph21List.map((b) => (
                      <tr key={b.id} className="border-b border-[var(--line)] last:border-b-0">
                        <td className="py-3 pr-4 text-navy whitespace-nowrap">{b.nomorBupot}</td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-navy">{b.penerimaNama}</div>
                          <div className="text-[13px] text-[var(--text-muted)]">{b.uraian}</div>
                        </td>
                        <td className="py-3 px-3 text-[var(--text-muted)]">
                          {b.ptkpStatus} {b.terKategori ? `TER ${b.terKategori}` : 'Pasal 17'}
                        </td>
                        <td className="py-3 px-3 text-right text-[var(--text-muted)]">
                          {formatRupiah(b.penghasilanBruto)}
                        </td>
                        <td className="py-3 px-3 text-right text-navy">{b.tarifPersen}%</td>
                        <td className="py-3 pl-3 text-right font-medium text-navy">
                          {formatRupiah(b.pphTerutang)}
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

  const unifList = sandbox.bupots.filter((b) => b.category === 'PPH23' || b.category === 'PPH4_AYAT2');
  const unifTax = Math.round((Number(brutoUnif) || 0) * ((Number(rateUnif) || 0) / 100));

  const handleSubmitUnif = (e: React.FormEvent) => {
    e.preventDefault();
    onRequestPassphrase(
      'Terbitkan bukti potong',
      `${namaVendor} (${formatRupiah(unifTax)})`,
      () =>
        createBupot({
          category: jenisUnif,
          penerimaNama: namaVendor,
          penerimaNpwp: npwpVendor,
          penghasilanBruto: Number(brutoUnif) || 0,
          customRatePersen: Number(rateUnif) || 2,
          masaPajak: '11-2026',
          uraian: uraianUnif,
        })
    );
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmitUnif} className="glass p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="unif-jenis" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Jenis PPh
            </label>
            <select
              id="unif-jenis"
              value={jenisUnif}
              onChange={(e) => {
                const val = e.target.value as 'PPH23' | 'PPH4_AYAT2';
                setJenisUnif(val);
                setRateUnif(val === 'PPH23' ? '2' : '10');
                setUraianUnif(
                  val === 'PPH23'
                    ? 'Jasa Konsultasi & Pemeliharaan Server'
                    : 'Sewa Gedung Kantor (PPh Final 4 ayat 2)'
                );
              }}
              className="input-field"
            >
              <option value="PPH23">PPh Pasal 23</option>
              <option value="PPH4_AYAT2">PPh Final Pasal 4 ayat 2</option>
            </select>
          </div>

          <div>
            <label htmlFor="unif-nama" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Nama penerima
            </label>
            <input
              id="unif-nama"
              type="text"
              value={namaVendor}
              onChange={(e) => setNamaVendor(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="unif-npwp" className="block text-[13px] text-[var(--text-muted)] mb-2">
              NPWP
            </label>
            <input
              id="unif-npwp"
              type="text"
              value={npwpVendor}
              onChange={(e) => setNpwpVendor(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="unif-uraian" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Uraian objek
            </label>
            <input
              id="unif-uraian"
              type="text"
              value={uraianUnif}
              onChange={(e) => setUraianUnif(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="unif-bruto" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Nilai bruto
            </label>
            <input
              id="unif-bruto"
              type="number"
              min={1000}
              step={500000}
              value={brutoUnif}
              onChange={(e) => setBrutoUnif(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="unif-tarif" className="block text-[13px] text-[var(--text-muted)] mb-2">
              Tarif (%)
            </label>
            <input
              id="unif-tarif"
              type="number"
              min={0}
              max={30}
              step={0.5}
              value={rateUnif}
              onChange={(e) => setRateUnif(e.target.value)}
              required
              className="input-field"
            />
          </div>
        </div>

        <div className="p-4 rounded-sm bg-paper border border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[13px] text-[var(--text-muted)]">PPh dipotong</div>
            <div className="text-[15px] font-semibold text-navy">{formatRupiah(unifTax)}</div>
          </div>

          <button type="submit" className="btn-primary w-full sm:w-auto px-6">
            Terbitkan
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-[20px] font-semibold text-navy">Daftar bukti potong</h2>
        <div className="glass p-6 md:p-8">
          {unifList.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-[var(--text-muted)]">
              Belum ada bukti potong unifikasi.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                    <th className="py-3 pr-4">Nomor</th>
                    <th className="py-3 px-3">Penerima</th>
                    <th className="py-3 px-3">Jenis</th>
                    <th className="py-3 px-3 text-right">DPP</th>
                    <th className="py-3 pl-3 text-right">PPh</th>
                  </tr>
                </thead>
                <tbody className="text-[15px]">
                  {unifList.map((b) => (
                    <tr key={b.id} className="border-b border-[var(--line)] last:border-b-0">
                      <td className="py-3 pr-4 text-navy whitespace-nowrap">{b.nomorBupot}</td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-navy">{b.penerimaNama}</div>
                        <div className="text-[13px] text-[var(--text-muted)]">{b.uraian}</div>
                      </td>
                      <td className="py-3 px-3 text-[var(--text-muted)]">
                        {b.category === 'PPH23' ? 'PPh 23' : 'PPh 4(2)'} ({b.tarifPersen}%)
                      </td>
                      <td className="py-3 px-3 text-right text-[var(--text-muted)]">
                        {formatRupiah(b.penghasilanBruto)}
                      </td>
                      <td className="py-3 pl-3 text-right font-medium text-navy">
                        {formatRupiah(b.pphTerutang)}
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
};
