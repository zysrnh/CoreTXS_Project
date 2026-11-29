import React, { useState } from 'react';
import { Calculator, Plus } from 'lucide-react';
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

  // PPh 21 form
  const [mode21, setMode21] = useState<'TER' | 'TAHUNAN'>('TER');
  const [namaPegawai, setNamaPegawai] = useState('Hendra Kusuma');
  const [npwpPegawai, setNpwpPegawai] = useState('3273051908880004');
  const [ptkp, setPtkp] = useState<PtkpStatus>('K/3');
  const [penghasilanInput, setPenghasilanInput] = useState('25000000');

  // Unifikasi form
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
        'Terbitkan e-Bupot PPh Pasal 21',
        `Mengesahkan Bukti Potong untuk ${namaPegawai} dengan potongan PPh 21 sebesar ${formatRupiah(taxDue)}.`,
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
                ? `Pemotongan Bulanan TER Kategori ${terPreview.kategori} (${terPreview.tarifPersen}%)`
                : `Penghitungan Tahunan Pasal 17 UU HPP (Status ${ptkp})`,
          })
      );
    };

    return (
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#142143] text-[#FFAF00] flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#142143]">
                  Kalkulator & e-Bupot PPh Pasal 21 (TER PP 58/2023 & Pasal 17 UU HPP)
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih mode Masa Jan–Nov (TER) atau Masa Desember / Tahunan (5 Lapisan Progresif UU HPP).
                </p>
              </div>
            </div>

            <div className="inline-flex bg-[#F4F5F7] p-1 rounded-full border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode21('TER');
                  setPenghasilanInput('25000000');
                }}
                className={`px-3.5 py-1.5 rounded-full font-bold cursor-pointer ${
                  mode21 === 'TER' ? 'bg-[#142143] text-white' : 'text-slate-600'
                }`}
              >
                Masa Jan–Nov (TER)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode21('TAHUNAN');
                  setPenghasilanInput('750000000');
                }}
                className={`px-3.5 py-1.5 rounded-full font-bold cursor-pointer ${
                  mode21 === 'TAHUNAN' ? 'bg-[#142143] text-white' : 'text-slate-600'
                }`}
              >
                Tahunan (5 Lapisan UU HPP)
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit21} className="mt-5 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Penerima Penghasilan</label>
                <input
                  type="text"
                  value={namaPegawai}
                  onChange={(e) => setNamaPegawai(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">NIK / NPWP 16 Digit</label>
                <input
                  type="text"
                  value={npwpPegawai}
                  onChange={(e) => setNpwpPegawai(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-mono text-[#142143]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Status PTKP</label>
                <select
                  value={ptkp}
                  onChange={(e) => setPtkp(e.target.value as PtkpStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143]"
                >
                  {PTKP_OPTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {mode21 === 'TER' ? 'Penghasilan Bruto Bulanan (Rp)' : 'Penghasilan Neto Setahun (Rp)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000000}
                  value={penghasilanInput}
                  onChange={(e) => setPenghasilanInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-extrabold text-[#142143]"
                />
              </div>
            </div>

            {mode21 === 'TER' ? (
              <div className="p-4 rounded-xl bg-[#F4F5F7] flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <div className="text-[11px] text-slate-500">Kategori TER ({ptkp})</div>
                    <div className="text-sm font-extrabold text-[#142143]">Kategori {terPreview.kategori}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Tarif Efektif Bulanan</div>
                    <div className="text-sm font-extrabold text-[#1A5D94]">{terPreview.tarifPersen}%</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">PPh Pasal 21 Terutang</div>
                    <div className="text-base font-extrabold text-[#142143]">
                      {formatRupiah(terPreview.pphTerutang)}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Terbitkan e-Bupot PPh 21
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F4F5F7] space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="text-[10px] text-slate-500">PTKP ({ptkp})</div>
                    <div className="font-extrabold text-[#142143]">{formatRupiah(annualPreview.ptkpNominal)}</div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="text-[10px] text-slate-500">PKP Setahun</div>
                    <div className="font-extrabold text-[#1A5D94]">{formatRupiah(annualPreview.pkpNominal)}</div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="text-[10px] text-slate-500">Total PPh 21 Setahun</div>
                    <div className="font-extrabold text-[#142143]">{formatRupiah(annualPreview.pphSetahun)}</div>
                  </div>
                  <div className="bg-[#142143] text-white p-3 rounded-xl">
                    <div className="text-[10px] text-[#FFAF00]">Estimasi per Bulan</div>
                    <div className="font-extrabold">{formatRupiah(annualPreview.estimasiPerBulan)}</div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <th className="py-2 px-3">Lapisan Progresif UU HPP</th>
                        <th className="py-2 px-3 text-right">PKP Kena Tarif</th>
                        <th className="py-2 px-3 text-center">Tarif</th>
                        <th className="py-2 px-3 text-right">PPh Terutang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {annualPreview.layers.map((ly) => (
                        <tr key={ly.label}>
                          <td className="py-2 px-3 font-semibold text-[#142143]">{ly.label}</td>
                          <td className="py-2 px-3 text-right text-slate-600">{formatRupiah(ly.taxableSlice)}</td>
                          <td className="py-2 px-3 text-center font-bold text-[#1A5D94]">
                            {Math.round(ly.rate * 100)}%
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-[#142143]">
                            {formatRupiah(ly.taxAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Terbitkan Bukti Potong Tahunan
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* List e-Bupot PPh 21 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
          <h3 className="text-sm font-extrabold text-[#142143] mb-3">Daftar Bukti Potong PPh Pasal 21</h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <th className="py-2.5 px-3">No. Bupot</th>
                <th className="py-2.5 px-3">Penerima</th>
                <th className="py-2.5 px-3">Skema</th>
                <th className="py-2.5 px-3 text-right">Bruto / Neto</th>
                <th className="py-2.5 px-3 text-right">Tarif</th>
                <th className="py-2.5 px-3 text-right">PPh Terutang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pph21List.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Belum ada bukti potong PPh 21.
                  </td>
                </tr>
              ) : (
                pph21List.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F4F5F7]">
                    <td className="py-3 px-3 font-mono text-[11px] font-bold text-[#142143]">{b.nomorBupot}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-[#142143]">{b.penerimaNama}</div>
                      <div className="text-[11px] text-slate-400">{b.uraian}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F5F7] text-[#1A5D94] font-bold text-[11px]">
                        {b.ptkpStatus} {b.terKategori ? `• TER ${b.terKategori}` : '• UU HPP'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600">{formatRupiah(b.penghasilanBruto)}</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-700">{b.tarifPersen}%</td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#142143]">{formatRupiah(b.pphTerutang)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // SubView: e-Bupot Unifikasi (PPh 23 & PPh Final 4 ayat 2)
  const unifList = sandbox.bupots.filter((b) => b.category === 'PPH23' || b.category === 'PPH4_AYAT2');
  const unifTax = Math.round((Number(brutoUnif) || 0) * ((Number(rateUnif) || 0) / 100));

  const handleSubmitUnif = (e: React.FormEvent) => {
    e.preventDefault();
    onRequestPassphrase(
      'Terbitkan e-Bupot Unifikasi',
      `Mengesahkan bukti potong ${jenisUnif === 'PPH23' ? 'PPh Pasal 23' : 'PPh Final Pasal 4(2)'} untuk ${namaVendor} senilai ${formatRupiah(unifTax)}.`,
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
    <div className="space-y-5">
      <form onSubmit={handleSubmitUnif} className="bg-white rounded-2xl border border-slate-200 p-6 text-xs space-y-4">
        <h2 className="text-sm font-extrabold text-[#142143] border-b border-slate-100 pb-3">
          Buat e-Bupot Unifikasi (PPh Pasal 23 & PPh Final Pasal 4 ayat 2)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Jenis PPh Unifikasi</label>
            <select
              value={jenisUnif}
              onChange={(e) => {
                const val = e.target.value as 'PPH23' | 'PPH4_AYAT2';
                setJenisUnif(val);
                setRateUnif(val === 'PPH23' ? '2' : '10');
                setUraianUnif(
                  val === 'PPH23' ? 'Jasa Konsultasi & Pemeliharaan Server' : 'Sewa Gedung Kantor (PPh Final 4 ayat 2)'
                );
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143]"
            >
              <option value="PPH23">PPh Pasal 23 (Jasa 2% / Dividen 15%)</option>
              <option value="PPH4_AYAT2">PPh Final Pasal 4 ayat (2) (Sewa 10%)</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nama Penerima / Vendor</label>
            <input
              type="text"
              value={namaVendor}
              onChange={(e) => setNamaVendor(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143]"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">NPWP 16 Digit</label>
            <input
              type="text"
              value={npwpVendor}
              onChange={(e) => setNpwpVendor(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-mono text-[#142143]"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Uraian Objek Pajak</label>
            <input
              type="text"
              value={uraianUnif}
              onChange={(e) => setUraianUnif(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143]"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">DPP / Nilai Bruto (Rp)</label>
            <input
              type="number"
              min={1000}
              step={500000}
              value={brutoUnif}
              onChange={(e) => setBrutoUnif(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-extrabold text-[#142143]"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Tarif (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              step={0.5}
              value={rateUnif}
              onChange={(e) => setRateUnif(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-bold text-[#142143]"
            />
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#F4F5F7] flex items-center justify-between">
          <div>
            <span className="text-slate-500">PPh Dipotong: </span>
            <strong className="text-sm text-[#142143]">{formatRupiah(unifTax)}</strong>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Terbitkan e-Bupot Unifikasi
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
        <h3 className="text-sm font-extrabold text-[#142143] mb-3">Daftar e-Bupot Unifikasi</h3>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <th className="py-2.5 px-3">No. Bupot</th>
              <th className="py-2.5 px-3">Penerima</th>
              <th className="py-2.5 px-3">Jenis</th>
              <th className="py-2.5 px-3 text-right">DPP</th>
              <th className="py-2.5 px-3 text-right">PPh Dipotong</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {unifList.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  Belum ada bukti potong Unifikasi.
                </td>
              </tr>
            ) : (
              unifList.map((b) => (
                <tr key={b.id} className="hover:bg-[#F4F5F7]">
                  <td className="py-3 px-3 font-mono text-[11px] font-bold text-[#142143]">{b.nomorBupot}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-[#142143]">{b.penerimaNama}</div>
                    <div className="text-[11px] text-slate-400">{b.uraian}</div>
                  </td>
                  <td className="py-3 px-3 font-bold text-[#1A5D94]">
                    {b.category === 'PPH23' ? 'PPh 23' : 'PPh 4(2)'} ({b.tarifPersen}%)
                  </td>
                  <td className="py-3 px-3 text-right text-slate-600">{formatRupiah(b.penghasilanBruto)}</td>
                  <td className="py-3 px-3 text-right font-extrabold text-[#142143]">{formatRupiah(b.pphTerutang)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
