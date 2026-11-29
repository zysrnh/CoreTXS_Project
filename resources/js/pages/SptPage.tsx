import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { CustomSelect } from '../components/CustomSelect';
import { useCoretax } from '../context/CoretaxContext';
import {
  HartaItem,
  KeluargaItem,
  NavPageId,
  SptKind,
  SptModel,
  SptReturn,
  UtangItem,
} from '../types/coretax';
import { generateId } from '../utils/generators';
import { formatRupiah, formatThousands, parseDigits } from '../utils/taxCalculator';

interface SptPageProps {
  onRequestPassphrase: (title: string, desc: string, onVerified: () => void) => void;
  onOpenBpe: (spt: SptReturn) => void;
  onNavigate: (page: NavPageId) => void;
}

const formatSptKind = (jenis: SptKind): string => {
  if (jenis === 'PPN_MASA') return 'SPT Masa PPN';
  if (jenis === 'PPH21_MASA') return 'SPT Masa PPh 21';
  return 'SPT Tahunan OP';
};

const formatSptStatus = (status: SptReturn['status']): string => {
  if (status === 'DILAPORKAN') return 'Dilaporkan';
  if (status === 'MENUNGGU_PEMBAYARAN') return 'Menunggu bayar';
  return 'Konsep';
};

type EditorTab = 'induk' | 'harta' | 'utang' | 'keluarga';

export const SptPage: React.FC<SptPageProps> = ({
  onRequestPassphrase,
  onOpenBpe,
  onNavigate,
}) => {
  const { sandbox, createSptDraft, updateSptConcept, postSptPrepopulated, submitSptReturn } =
    useCoretax();
  const [jenis, setJenis] = useState<SptKind>('PPN_MASA');
  const [modelSpt, setModelSpt] = useState<SptModel>('NORMAL');
  const [masaPajak, setMasaPajak] = useState('11-2026');
  const [annualNeto, setAnnualNeto] = useState('750000000');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState<EditorTab>('induk');

  const [hartaNama, setHartaNama] = useState('');
  const [hartaTahun, setHartaTahun] = useState('2026');
  const [hartaNilai, setHartaNilai] = useState('');
  const [utangPemberi, setUtangPemberi] = useState('');
  const [utangTahun, setUtangTahun] = useState('2026');
  const [utangNilai, setUtangNilai] = useState('');
  const [keluargaNama, setKeluargaNama] = useState('');
  const [keluargaNik, setKeluargaNik] = useState('');
  const [keluargaHubungan, setKeluargaHubungan] = useState('Anak kandung');

  if (!sandbox) return null;

  const editing = editingId ? sandbox.spts.find((s) => s.id === editingId) ?? null : null;

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const draft = createSptDraft(jenis, masaPajak, Number(annualNeto) || 0, modelSpt);
    setFeedback({ ok: true, text: 'Konsep SPT dibuat. Buka konsep lalu tekan Posting.' });
    setEditingId(draft.id);
    setTab('induk');
  };

  const handleSubmitWithMethod = (spt: SptReturn, method: 'BILLING' | 'DEPOSIT') => {
    const title =
      spt.kurangBayar <= 0
        ? 'Bayar dan lapor'
        : method === 'DEPOSIT'
        ? 'Bayar via deposit'
        : 'Buat kode billing';

    onRequestPassphrase(
      title,
      `${formatSptKind(spt.jenis)} masa ${spt.masaPajak}`,
      () => {
        const res = submitSptReturn(spt.id, method);
        setFeedback({ ok: res.ok, text: res.message });
        if (res.ok && res.spt && res.spt.status === 'DILAPORKAN') {
          setEditingId(null);
          onOpenBpe(res.spt);
        }
      }
    );
  };

  const addHarta = (spt: SptReturn) => {
    if (!hartaNama.trim() || !hartaNilai) return;
    const item: HartaItem = {
      id: generateId('HRT'),
      nama: hartaNama.trim(),
      tahun: hartaTahun,
      nilai: Number(hartaNilai) || 0,
    };
    updateSptConcept(spt.id, { hartaList: [...(spt.hartaList ?? []), item] });
    setHartaNama('');
    setHartaNilai('');
  };

  const addUtang = (spt: SptReturn) => {
    if (!utangPemberi.trim() || !utangNilai) return;
    const item: UtangItem = {
      id: generateId('UTG'),
      pemberi: utangPemberi.trim(),
      tahun: utangTahun,
      nilai: Number(utangNilai) || 0,
    };
    updateSptConcept(spt.id, { utangList: [...(spt.utangList ?? []), item] });
    setUtangPemberi('');
    setUtangNilai('');
  };

  const addKeluarga = (spt: SptReturn) => {
    if (!keluargaNama.trim()) return;
    const item: KeluargaItem = {
      id: generateId('KLG'),
      nama: keluargaNama.trim(),
      nik: keluargaNik.trim(),
      hubungan: keluargaHubungan,
    };
    updateSptConcept(spt.id, { keluargaList: [...(spt.keluargaList ?? []), item] });
    setKeluargaNama('');
    setKeluargaNik('');
  };

  const renderEditor = (spt: SptReturn) => {
    const isTahunan = spt.jenis === 'PPH_TAHUNAN_OP';
    const tabs: { id: EditorTab; label: string }[] = isTahunan
      ? [
          { id: 'induk', label: 'Induk SPT' },
          { id: 'harta', label: 'Lampiran harta' },
          { id: 'utang', label: 'Lampiran utang' },
          { id: 'keluarga', label: 'Daftar keluarga' },
        ]
      : [{ id: 'induk', label: 'Induk SPT' }];
    const locked = spt.status !== 'KONSEP';

    return (
      <div className="card-surface p-6 space-y-5 animate-page-enter">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#011E60]">
              {formatSptKind(spt.jenis)} ({spt.masaPajak})
            </h2>
            <p className="text-xs text-[#011E60]/60">
              Model {spt.modelSpt === 'PEMBETULAN' ? 'Pembetulan' : 'Normal'} •{' '}
              {spt.posted ? 'Sudah diposting' : 'Belum diposting'}
            </p>
          </div>
          <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">
            Tutup konsep
          </button>
        </div>

        {tabs.length > 1 && (
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#F2F1EF] text-xs font-semibold">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 h-9 rounded-lg transition-all duration-150 cursor-pointer ${
                  tab === t.id ? 'bg-white text-[#011E60] shadow-sm' : 'text-[#011E60]/60'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {tab === 'induk' && (
          <div className="space-y-4">
            {isTahunan && (
              <div className="max-w-sm">
                <label className="block text-xs font-medium text-[#011E60]/70 mb-1">
                  Penghasilan neto setahun
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={locked}
                  value={formatThousands(spt.penghasilanNeto ?? 0)}
                  onChange={(e) =>
                    updateSptConcept(spt.id, {
                      penghasilanNeto: Number(parseDigits(e.target.value)) || 0,
                    })
                  }
                  className="input-field"
                />
              </div>
            )}

            <div className="tile-surface p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {spt.jenis === 'PPN_MASA' && (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#011E60]/60">Pajak keluaran</span>
                    <span className="font-semibold text-[#011E60]">
                      {formatRupiah(spt.pajakKeluaran ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#011E60]/60">Pajak masukan</span>
                    <span className="font-semibold text-[#011E60]">
                      {formatRupiah(spt.pajakMasukan ?? 0)}
                    </span>
                  </div>
                </>
              )}
              {isTahunan && (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#011E60]/60">PTKP</span>
                    <span className="font-semibold text-[#011E60]">
                      {formatRupiah(spt.ptkpNominal ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#011E60]/60">PKP</span>
                    <span className="font-semibold text-[#011E60]">
                      {formatRupiah(spt.pkpNominal ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#011E60]/60">Kredit pajak</span>
                    <span className="font-semibold text-[#011E60]">
                      {formatRupiah(spt.kreditPajak ?? 0)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[#011E60]/60">Pajak terutang</span>
                <span className="font-semibold text-[#011E60]">
                  {formatRupiah(spt.pajakTerutang)}
                </span>
              </div>
              <div className="flex justify-between gap-2 sm:col-span-2 pt-2 border-t border-[#011E60]/10">
                <span className="text-[#011E60]/60">Posisi SPT</span>
                <span
                  className={`font-bold ${
                    spt.kurangBayar > 0
                      ? 'text-[#B3261E]'
                      : spt.kurangBayar < 0
                      ? 'text-[#1E7A4C]'
                      : 'text-[#011E60]'
                  }`}
                >
                  {spt.kurangBayar > 0
                    ? `Kurang bayar ${formatRupiah(spt.kurangBayar)}`
                    : spt.kurangBayar < 0
                    ? `Lebih bayar ${formatRupiah(Math.abs(spt.kurangBayar))}`
                    : 'Nihil'}
                </span>
              </div>
            </div>
          </div>
        )}

        {tab === 'harta' && isTahunan && (
          <div className="space-y-4">
            {!locked && (
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_1fr_auto] gap-3 items-end">
                <input
                  type="text"
                  value={hartaNama}
                  onChange={(e) => setHartaNama(e.target.value)}
                  placeholder="Nama harta"
                  aria-label="Nama harta"
                  className="input-field"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={hartaTahun}
                  onChange={(e) => setHartaTahun(parseDigits(e.target.value).slice(0, 4))}
                  placeholder="Tahun"
                  aria-label="Tahun perolehan"
                  className="input-field"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousands(hartaNilai)}
                  onChange={(e) => setHartaNilai(parseDigits(e.target.value))}
                  placeholder="Harga perolehan"
                  aria-label="Harga perolehan"
                  className="input-field"
                />
                <button type="button" onClick={() => addHarta(spt)} className="btn-secondary">
                  Tambah
                </button>
              </div>
            )}
            <ItemTable
              empty="Belum ada harta."
              headers={['Nama harta', 'Tahun', 'Harga perolehan']}
              rows={(spt.hartaList ?? []).map((h) => ({
                id: h.id,
                cells: [h.nama, h.tahun, formatRupiah(h.nilai)],
              }))}
              locked={locked}
              onDelete={(id) =>
                updateSptConcept(spt.id, {
                  hartaList: (spt.hartaList ?? []).filter((h) => h.id !== id),
                })
              }
            />
          </div>
        )}

        {tab === 'utang' && isTahunan && (
          <div className="space-y-4">
            {!locked && (
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_1fr_auto] gap-3 items-end">
                <input
                  type="text"
                  value={utangPemberi}
                  onChange={(e) => setUtangPemberi(e.target.value)}
                  placeholder="Pemberi pinjaman"
                  aria-label="Pemberi pinjaman"
                  className="input-field"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={utangTahun}
                  onChange={(e) => setUtangTahun(parseDigits(e.target.value).slice(0, 4))}
                  placeholder="Tahun"
                  aria-label="Tahun pinjaman"
                  className="input-field"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousands(utangNilai)}
                  onChange={(e) => setUtangNilai(parseDigits(e.target.value))}
                  placeholder="Sisa utang"
                  aria-label="Sisa utang"
                  className="input-field"
                />
                <button type="button" onClick={() => addUtang(spt)} className="btn-secondary">
                  Tambah
                </button>
              </div>
            )}
            <ItemTable
              empty="Belum ada utang."
              headers={['Pemberi pinjaman', 'Tahun', 'Sisa utang']}
              rows={(spt.utangList ?? []).map((u) => ({
                id: u.id,
                cells: [u.pemberi, u.tahun, formatRupiah(u.nilai)],
              }))}
              locked={locked}
              onDelete={(id) =>
                updateSptConcept(spt.id, {
                  utangList: (spt.utangList ?? []).filter((u) => u.id !== id),
                })
              }
            />
          </div>
        )}

        {tab === 'keluarga' && isTahunan && (
          <div className="space-y-4">
            {!locked && (
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
                <input
                  type="text"
                  value={keluargaNama}
                  onChange={(e) => setKeluargaNama(e.target.value)}
                  placeholder="Nama anggota"
                  aria-label="Nama anggota keluarga"
                  className="input-field"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={keluargaNik}
                  onChange={(e) => setKeluargaNik(parseDigits(e.target.value).slice(0, 16))}
                  placeholder="NIK"
                  aria-label="NIK"
                  className="input-field"
                />
                <CustomSelect
                  value={keluargaHubungan}
                  onChange={setKeluargaHubungan}
                  ariaLabel="Hubungan keluarga"
                  options={[
                    { value: 'Istri', label: 'Istri' },
                    { value: 'Suami', label: 'Suami' },
                    { value: 'Anak kandung', label: 'Anak kandung' },
                    { value: 'Anak tiri', label: 'Anak tiri' },
                    { value: 'Orang tua', label: 'Orang tua' },
                  ]}
                />
                <button type="button" onClick={() => addKeluarga(spt)} className="btn-secondary">
                  Tambah
                </button>
              </div>
            )}
            <ItemTable
              empty="Belum ada anggota keluarga."
              headers={['Nama', 'NIK', 'Hubungan']}
              rows={(spt.keluargaList ?? []).map((k) => ({
                id: k.id,
                cells: [k.nama, k.nik || '-', k.hubungan],
              }))}
              locked={locked}
              onDelete={(id) =>
                updateSptConcept(spt.id, {
                  keluargaList: (spt.keluargaList ?? []).filter((k) => k.id !== id),
                })
              }
            />
          </div>
        )}

        {!locked && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#011E60]/10">
            <button
              type="button"
              onClick={() => postSptPrepopulated(spt.id)}
              className="btn-secondary"
            >
              Posting
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {!spt.posted && (
                <span className="text-xs text-[#011E60]/60">Posting dulu sebelum bayar dan lapor.</span>
              )}
              {spt.kurangBayar > 0 ? (
                <>
                  <button
                    type="button"
                    disabled={!spt.posted}
                    onClick={() => handleSubmitWithMethod(spt, 'DEPOSIT')}
                    className="btn-primary"
                  >
                    Bayar deposit dan lapor
                  </button>
                  <button
                    type="button"
                    disabled={!spt.posted}
                    onClick={() => handleSubmitWithMethod(spt, 'BILLING')}
                    className="btn-secondary"
                  >
                    Buat billing
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!spt.posted}
                  onClick={() => handleSubmitWithMethod(spt, 'BILLING')}
                  className="btn-primary"
                >
                  Bayar dan lapor
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateDraft} className="card-surface p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="spt-jenis" className="block text-xs font-medium text-[#011E60]/70 mb-1">
              Jenis SPT
            </label>
            <CustomSelect
              value={jenis}
              onChange={(val) => setJenis(val as SptKind)}
              ariaLabel="Jenis SPT"
              options={[
                { value: 'PPN_MASA', label: 'SPT Masa PPN' },
                { value: 'PPH21_MASA', label: 'SPT Masa PPh 21' },
                { value: 'PPH_TAHUNAN_OP', label: 'SPT Tahunan OP' },
              ]}
            />
          </div>

          <div>
            <label htmlFor="spt-masa" className="block text-xs font-medium text-[#011E60]/70 mb-1">
              Masa pajak
            </label>
            <input
              id="spt-masa"
              type="text"
              value={jenis === 'PPH_TAHUNAN_OP' ? 'Tahunan-2026' : masaPajak}
              onChange={(e) => setMasaPajak(e.target.value)}
              disabled={jenis === 'PPH_TAHUNAN_OP'}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="spt-model" className="block text-xs font-medium text-[#011E60]/70 mb-1">
              Model SPT
            </label>
            <CustomSelect
              value={modelSpt}
              onChange={(val) => setModelSpt(val as SptModel)}
              ariaLabel="Model SPT"
              options={[
                { value: 'NORMAL', label: 'Normal' },
                { value: 'PEMBETULAN', label: 'Pembetulan' },
              ]}
            />
          </div>

          {jenis === 'PPH_TAHUNAN_OP' && (
            <div>
              <label htmlFor="spt-neto" className="block text-xs font-medium text-[#011E60]/70 mb-1">
                Penghasilan neto setahun
              </label>
              <input
                id="spt-neto"
                type="text"
                inputMode="numeric"
                value={formatThousands(annualNeto)}
                onChange={(e) => setAnnualNeto(parseDigits(e.target.value))}
                className="input-field"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#011E60]/10">
          <div className="text-sm text-[#011E60]/70">
            Saldo deposit:{' '}
            <span className="font-bold text-[#011E60]">{formatRupiah(sandbox.depositBalance)}</span>
          </div>
          <button type="submit" className="btn-primary w-full sm:w-auto">
            Buat konsep
          </button>
        </div>

        {feedback && (
          <p
            role={feedback.ok ? 'status' : 'alert'}
            className={`text-xs font-medium ${feedback.ok ? 'text-[#1E7A4C]' : 'text-[#B3261E]'}`}
          >
            {feedback.text}
          </p>
        )}
      </form>

      {editing && renderEditor(editing)}

      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#011E60]">Daftar SPT</h2>
        {sandbox.spts.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#011E60]/50">Belum ada konsep SPT.</p>
        ) : (
          <div className="divide-y divide-[#011E60]/8">
            {sandbox.spts.map((spt) => (
              <div
                key={spt.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5 text-sm">
                    <span className="font-bold text-[#011E60]">
                      {formatSptKind(spt.jenis)} ({spt.masaPajak})
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        spt.status === 'DILAPORKAN'
                          ? 'bg-emerald-50 text-[#1E7A4C]'
                          : 'bg-[#6A7FC0]/15 text-[#011E60]'
                      }`}
                    >
                      {formatSptStatus(spt.status)}
                    </span>
                    <span className="text-xs text-[#011E60]/55">
                      {spt.modelSpt === 'PEMBETULAN' ? 'Pembetulan' : 'Normal'}
                    </span>
                  </div>

                  <div className="text-sm font-semibold">
                    {!spt.posted && spt.status === 'KONSEP' ? (
                      <span className="text-[#011E60]/55">Belum diposting</span>
                    ) : spt.kurangBayar > 0 ? (
                      <span className="text-[#B3261E]">
                        Kurang bayar {formatRupiah(spt.kurangBayar)}
                      </span>
                    ) : spt.kurangBayar < 0 ? (
                      <span className="text-[#1E7A4C]">
                        Lebih bayar {formatRupiah(Math.abs(spt.kurangBayar))}
                      </span>
                    ) : (
                      <span className="text-[#011E60]/80">Nihil</span>
                    )}
                    {spt.bpeNomor && (
                      <span className="ml-3 font-mono text-xs text-[#011E60]/50">{spt.bpeNomor}</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {spt.status === 'KONSEP' && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(spt.id);
                        setTab('induk');
                      }}
                      className="btn-primary"
                    >
                      Isi SPT
                    </button>
                  )}

                  {spt.status === 'MENUNGGU_PEMBAYARAN' && (
                    <button
                      type="button"
                      onClick={() => onNavigate('pembayaran')}
                      className="btn-primary"
                    >
                      Bayar
                    </button>
                  )}

                  {spt.status === 'DILAPORKAN' && (
                    <button type="button" onClick={() => onOpenBpe(spt)} className="btn-secondary">
                      Cetak BPE
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ItemTableProps {
  empty: string;
  headers: string[];
  rows: { id: string; cells: string[] }[];
  locked: boolean;
  onDelete: (id: string) => void;
}

const ItemTable: React.FC<ItemTableProps> = ({ empty, headers, rows, locked, onDelete }) => {
  if (rows.length === 0) {
    return <p className="py-4 text-center text-sm text-[#011E60]/50">{empty}</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/55">
            {headers.map((h) => (
              <th key={h} className="py-3 pr-4">
                {h}
              </th>
            ))}
            {!locked && <th className="py-3 text-right">Aksi</th>}
          </tr>
        </thead>
        <tbody className="text-sm divide-y divide-[#011E60]/8">
          {rows.map((row) => (
            <tr key={row.id}>
              {row.cells.map((cell, i) => (
                <td key={i} className="py-3 pr-4 text-[#011E60]">
                  {cell}
                </td>
              ))}
              {!locked && (
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onDelete(row.id)}
                    aria-label="Hapus baris"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#011E60]/45 hover:text-[#B3261E] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
