import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { PtkpStatus } from '../types/coretax';
import {
  calculatePph21AnnualUuHpp,
  calculatePph21Ter,
  formatRupiah,
  formatThousands,
  parseDigits,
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
        <div className="card-surface p-6 space-y-5">
          <div className="inline-flex p-1 rounded-xl bg-[#F2F1EF] text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode21('TER');
                setPenghasilanInput('25000000');
              }}
              className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
                mode21 === 'TER' ? 'bg-white text-[#011E60] shadow-sm' : 'text-[#011E60]/60'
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
              className={`px-4 h-9 rounded-lg transition-colors cursor-pointer ${
                mode21 === 'TAHUNAN' ? 'bg-white text-[#011E60] shadow-sm' : 'text-[#011E60]/60'
              }`}
            >
              Tahunan pasal 17
            </button>
          </div>

          <form onSubmit={handleSubmit21} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="bp-nama" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
                <label htmlFor="bp-npwp" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
                <label htmlFor="bp-ptkp" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
                <label htmlFor="bp-bruto" className="block text-xs font-medium text-[#011E60]/60 mb-1">
                  {mode21 === 'TER' ? 'Bruto bulanan' : 'Neto setahun'}
                </label>
                <input
                  id="bp-bruto"
                  type="text"
                  inputMode="numeric"
                  value={formatThousands(penghasilanInput)}
                  onChange={(e) => setPenghasilanInput(parseDigits(e.target.value))}
                  required
                  className="input-field"
                />
              </div>
            </div>

            {mode21 === 'TER' ? (
              <div className="tile-surface p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <div className="text-xs text-[#011E60]/50">Kategori TER</div>
                    <div className="text-sm font-bold text-[#011E60]">
                      Kategori {terPreview.kategori}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#011E60]/50">Tarif</div>
                    <div className="text-sm font-bold text-[#6A7FC0]">{terPreview.tarifPersen}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-[#011E60]/50">PPh 21 terutang</div>
                    <div className="text-sm font-bold text-[#011E60]">
                      {formatRupiah(terPreview.pphTerutang)}
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full sm:w-auto">
                  Terbitkan
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="tile-surface p-4">
                    <div className="text-xs text-[#011E60]/50">PTKP ({ptkp})</div>
                    <div className="text-sm font-bold text-[#011E60] mt-1">
                      {formatRupiah(annualPreview.ptkpNominal)}
                    </div>
                  </div>
                  <div className="tile-surface p-4">
                    <div className="text-xs text-[#011E60]/50">PKP setahun</div>
                    <div className="text-sm font-bold text-[#011E60] mt-1">
                      {formatRupiah(annualPreview.pkpNominal)}
                    </div>
                  </div>
                  <div className="tile-surface p-4">
                    <div className="text-xs text-[#011E60]/50">PPh 21 setahun</div>
                    <div className="text-sm font-bold text-[#6A7FC0] mt-1">
                      {formatRupiah(annualPreview.pphSetahun)}
                    </div>
                  </div>
                  <div className="tile-surface p-4">
                    <div className="text-xs text-[#011E60]/50">Estimasi per bulan</div>
                    <div className="text-sm font-bold text-[#011E60] mt-1">
                      {formatRupiah(annualPreview.estimasiPerBulan)}
                    </div>
                  </div>
                </div>

                <div className="tile-surface p-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                        <th className="py-2 pr-4">Lapisan tarif</th>
                        <th className="py-2 px-3 text-right">PKP</th>
                        <th className="py-2 px-3 text-right">Tarif</th>
                        <th className="py-2 pl-3 text-right">PPh</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-[#011E60]/10">
                      {annualPreview.layers.map((ly) => (
                        <tr key={ly.label}>
                          <td className="py-2 pr-4 text-[#011E60]">{ly.label}</td>
                          <td className="py-2 px-3 text-right text-[#011E60]/60">
                            {formatRupiah(ly.taxableSlice)}
                          </td>
                          <td className="py-2 px-3 text-right text-[#011E60]/80">
                            {Math.round(ly.rate * 100)}%
                          </td>
                          <td className="py-2 pl-3 text-right font-semibold text-[#011E60]">
                            {formatRupiah(ly.taxAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <button type="submit" className="btn-primary w-full sm:w-auto">
                    Terbitkan
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#011E60]">Daftar bukti potong</h2>
          {pph21List.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#011E60]/50">
              Belum ada bukti potong PPh 21.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                    <th className="py-3 pr-4">Nomor</th>
                    <th className="py-3 px-3">Penerima</th>
                    <th className="py-3 px-3">Skema</th>
                    <th className="py-3 px-3 text-right">Bruto</th>
                    <th className="py-3 px-3 text-right">Tarif</th>
                    <th className="py-3 pl-3 text-right">PPh</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-[#011E60]/8">
                  {pph21List.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F2F1EF]/50">
                      <td className="py-3 pr-4 font-mono text-xs text-[#011E60] whitespace-nowrap">
                        {b.nomorBupot}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#011E60]">{b.penerimaNama}</div>
                        <div className="text-xs text-[#011E60]/50">{b.uraian}</div>
                      </td>
                      <td className="py-3 px-3 text-[#011E60]/60">
                        {b.ptkpStatus} {b.terKategori ? `TER ${b.terKategori}` : 'Pasal 17'}
                      </td>
                      <td className="py-3 px-3 text-right text-[#011E60]/60">
                        {formatRupiah(b.penghasilanBruto)}
                      </td>
                      <td className="py-3 px-3 text-right text-[#011E60]/80">{b.tarifPersen}%</td>
                      <td className="py-3 pl-3 text-right font-semibold text-[#011E60]">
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
      <form onSubmit={handleSubmitUnif} className="card-surface p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="unif-jenis" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
            <label htmlFor="unif-nama" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
            <label htmlFor="unif-npwp" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
            <label htmlFor="unif-uraian" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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
            <label htmlFor="unif-bruto" className="block text-xs font-medium text-[#011E60]/60 mb-1">
              Nilai bruto
            </label>
            <input
              id="unif-bruto"
              type="text"
              inputMode="numeric"
              value={formatThousands(brutoUnif)}
              onChange={(e) => setBrutoUnif(parseDigits(e.target.value))}
              required
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="unif-tarif" className="block text-xs font-medium text-[#011E60]/60 mb-1">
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

        <div className="tile-surface p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#011E60]/50">PPh dipotong</div>
            <div className="text-sm font-bold text-[#6A7FC0]">{formatRupiah(unifTax)}</div>
          </div>

          <button type="submit" className="btn-primary w-full sm:w-auto">
            Terbitkan
          </button>
        </div>
      </form>

      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#011E60]">Daftar bukti potong</h2>
        {unifList.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#011E60]/50">
            Belum ada bukti potong unifikasi.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                  <th className="py-3 pr-4">Nomor</th>
                  <th className="py-3 px-3">Penerima</th>
                  <th className="py-3 px-3">Jenis</th>
                  <th className="py-3 px-3 text-right">DPP</th>
                  <th className="py-3 pl-3 text-right">PPh</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {unifList.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4 font-mono text-xs text-[#011E60] whitespace-nowrap">
                      {b.nomorBupot}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#011E60]">{b.penerimaNama}</div>
                      <div className="text-xs text-[#011E60]/50">{b.uraian}</div>
                    </td>
                    <td className="py-3 px-3 text-[#011E60]/60">
                      {b.category === 'PPH23' ? 'PPh 23' : 'PPh 4(2)'} ({b.tarifPersen}%)
                    </td>
                    <td className="py-3 px-3 text-right text-[#011E60]/60">
                      {formatRupiah(b.penghasilanBruto)}
                    </td>
                    <td className="py-3 pl-3 text-right font-semibold text-[#011E60]">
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
  );
};
