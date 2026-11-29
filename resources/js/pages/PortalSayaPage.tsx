import React, { useState } from 'react';
import { useCoretax } from '../context/CoretaxContext';
import { formatRupiah } from '../utils/taxCalculator';

interface PortalSayaPageProps {
  subView: 'profil' | 'ledger';
}

export const PortalSayaPage: React.FC<PortalSayaPageProps> = ({ subView }) => {
  const { student, sandbox, switchRole, updatePassphrase } = useCoretax();
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | 'DEPOSIT' | 'PPN' | 'PPH21'>('ALL');

  if (!student || !sandbox) return null;

  const handlePassUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 8) {
      setPassMsg({
        ok: false,
        text: 'Passphrase terlalu pendek. Gunakan minimal 8 karakter.',
      });
      return;
    }
    updatePassphrase(newPass.trim());
    setNewPass('');
    setPassMsg({ ok: true, text: 'Tersimpan.' });
  };

  if (subView === 'profil') {
    const { profile } = sandbox;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#011E60]">Wajib pajak badan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">Nama</div>
                <div className="text-sm font-semibold text-[#011E60] mt-1">{profile.namaBadan}</div>
              </div>
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">NPWP</div>
                <div className="text-sm font-mono font-semibold text-[#011E60] mt-1">{profile.npwpBadan16}</div>
              </div>
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">NITKU</div>
                <div className="text-sm font-mono font-semibold text-[#011E60] mt-1">{profile.nitku22}</div>
              </div>
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">Status PKP</div>
                <div className="text-sm font-semibold text-[#011E60] mt-1">
                  {profile.isPkp ? 'Aktif' : 'Non-PKP'}
                </div>
              </div>
              <div className="sm:col-span-2 tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">KLU dan alamat</div>
                <div className="text-sm font-semibold text-[#011E60] mt-1">{profile.klu}</div>
                <div className="text-xs text-[#011E60]/60 mt-1">{profile.alamat}</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#011E60]/10">
              <span className="text-sm text-[#011E60]/70">
                {sandbox.activeRole === 'BADAN' ? 'Sedang aktif' : 'Tidak aktif'}
              </span>
              <button
                type="button"
                onClick={() => switchRole('BADAN')}
                disabled={sandbox.activeRole === 'BADAN'}
                className="btn-secondary"
              >
                Gunakan badan
              </button>
            </div>
          </div>

          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#011E60]">Wajib pajak pribadi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">Nama</div>
                <div className="text-sm font-semibold text-[#011E60] mt-1">{profile.namaOp}</div>
              </div>
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">NPWP</div>
                <div className="text-sm font-mono font-semibold text-[#011E60] mt-1">{profile.npwpOp16}</div>
              </div>
              <div className="tile-surface p-4">
                <div className="text-xs text-[#011E60]/50">PTKP</div>
                <div className="text-sm font-semibold text-[#011E60] mt-1">{profile.ptkpStatus}</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#011E60]/10">
              <span className="text-sm text-[#011E60]/70">
                {sandbox.activeRole === 'OP' ? 'Sedang aktif' : 'Tidak aktif'}
              </span>
              <button
                type="button"
                onClick={() => switchRole('OP')}
                disabled={sandbox.activeRole === 'OP'}
                className="btn-secondary"
              >
                Gunakan pribadi
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#011E60]">Kode otorisasi</h2>
            <div className="tile-surface p-4">
              <div className="text-xs text-[#011E60]/50">Passphrase aktif</div>
              <div className="text-sm font-mono font-bold text-[#011E60] mt-1">
                {sandbox.profile.passphrase}
              </div>
            </div>

            <form onSubmit={handlePassUpdate} className="space-y-3.5">
              <div>
                <input
                  type="text"
                  value={newPass}
                  onChange={(e) => {
                    setNewPass(e.target.value);
                    if (passMsg) setPassMsg(null);
                  }}
                  placeholder="Passphrase baru"
                  aria-label="Passphrase baru"
                  className="input-field"
                />
                {passMsg && (
                  <p
                    role={passMsg.ok ? 'status' : 'alert'}
                    className={`mt-2 text-xs font-medium ${passMsg.ok ? 'text-[#1E7A4C]' : 'text-[#B3261E]'}`}
                  >
                    {passMsg.text}
                  </p>
                )}
              </div>

              <button type="submit" className="btn-primary w-full">
                Simpan
              </button>
            </form>
          </div>

          <div className="card-surface p-6 space-y-1.5">
            <div className="text-xs font-medium text-[#011E60]/50">Praktikan</div>
            <div className="text-base font-bold text-[#011E60]">{student.nama}</div>
            <div className="text-xs text-[#011E60]/60">
              {student.nim} • {student.email ?? `${student.nim.toLowerCase()}@fellow.lpkia.ac.id`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredLedger = sandbox.ledger.filter(
    (l) => ledgerFilter === 'ALL' || l.kategori === ledgerFilter
  );
  const totalDebit = filteredLedger.reduce((s, l) => s + l.debit, 0);
  const totalKredit = filteredLedger.reduce((s, l) => s + l.kredit, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs text-[#011E60]/50">Total debit</div>
          <div className="text-xl font-bold text-[#011E60]">{formatRupiah(totalDebit)}</div>
        </div>
        <div className="card-surface p-5 space-y-1">
          <div className="text-xs text-[#011E60]/50">Total kredit</div>
          <div className="text-xl font-bold text-[#1E7A4C]">{formatRupiah(totalKredit)}</div>
        </div>
        <div className="rounded-2xl bg-[#011E60] text-white p-5 space-y-1">
          <div className="text-xs text-[#F2F1EF]/70">Saldo deposit</div>
          <div className="text-xl font-bold">{formatRupiah(sandbox.depositBalance)}</div>
        </div>
      </div>

      <div className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'ALL', label: 'Semua' },
            { id: 'DEPOSIT', label: 'Deposit' },
            { id: 'PPN', label: 'PPN' },
            { id: 'PPH21', label: 'PPh 21' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLedgerFilter(tab.id)}
              className={`h-10 px-4 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                ledgerFilter === tab.id
                  ? 'bg-[#011E60] text-white'
                  : 'bg-[#F2F1EF] text-[#011E60]/70 hover:bg-[#011E60]/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredLedger.length === 0 ? (
          <div className="py-6 text-center space-y-3">
            <p className="text-sm text-[#011E60]/50">Belum ada mutasi pada kategori ini.</p>
            <button type="button" onClick={() => setLedgerFilter('ALL')} className="btn-secondary">
              Tampilkan semua
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#011E60]/12 text-xs font-semibold text-[#011E60]/50">
                  <th className="py-3 pr-4">Tanggal</th>
                  <th className="py-3 px-3">Referensi</th>
                  <th className="py-3 px-3">KAP-KJS</th>
                  <th className="py-3 px-3">Masa</th>
                  <th className="py-3 px-3">Uraian</th>
                  <th className="py-3 px-3 text-right">Debit</th>
                  <th className="py-3 pl-3 text-right">Kredit</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#011E60]/8">
                {filteredLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F2F1EF]/50">
                    <td className="py-3 pr-4 text-[#011E60]/60 whitespace-nowrap">{entry.tanggal}</td>
                    <td className="py-3 px-3 font-mono text-xs text-[#011E60]">{entry.referensi}</td>
                    <td className="py-3 px-3 text-[#011E60]/60">{entry.kapKjs}</td>
                    <td className="py-3 px-3 text-[#011E60]/60">{entry.masaPajak}</td>
                    <td className="py-3 px-3 text-[#011E60]">{entry.deskripsi}</td>
                    <td className="py-3 px-3 text-right font-medium text-[#011E60]">
                      {entry.debit > 0 ? formatRupiah(entry.debit) : '-'}
                    </td>
                    <td className="py-3 pl-3 text-right font-medium text-[#1E7A4C]">
                      {entry.kredit > 0 ? formatRupiah(entry.kredit) : '-'}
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
