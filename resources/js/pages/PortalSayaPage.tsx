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
          <div className="space-y-3">
            <h2 className="text-[20px] font-semibold text-navy">Wajib pajak badan</h2>
            <div className="glass p-6 md:p-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">Nama</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.namaBadan}</div>
                </div>
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">NPWP</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.npwpBadan16}</div>
                </div>
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">NITKU</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.nitku22}</div>
                </div>
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">Status PKP</div>
                  <div className="text-[15px] font-medium text-navy mt-1">
                    {profile.isPkp ? 'Aktif' : 'Non-PKP'}
                  </div>
                </div>
                <div className="sm:col-span-2 p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">KLU dan alamat</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.klu}</div>
                  <div className="text-[13px] text-[var(--text-muted)] mt-1">{profile.alamat}</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <span className="text-[15px] text-navy">
                  {sandbox.activeRole === 'BADAN' ? 'Aktif' : 'Tidak aktif'}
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
          </div>

          <div className="space-y-3">
            <h2 className="text-[20px] font-semibold text-navy">Wajib pajak pribadi</h2>
            <div className="glass p-6 md:p-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">Nama</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.namaOp}</div>
                </div>
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">NPWP</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.npwpOp16}</div>
                </div>
                <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                  <div className="text-[13px] text-[var(--text-muted)]">PTKP</div>
                  <div className="text-[15px] font-medium text-navy mt-1">{profile.ptkpStatus}</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <span className="text-[15px] text-navy">
                  {sandbox.activeRole === 'OP' ? 'Aktif' : 'Tidak aktif'}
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
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h2 className="text-[20px] font-semibold text-navy">Kode otorisasi</h2>
            <div className="glass p-6 md:p-8 space-y-4">
              <div className="p-4 rounded-sm bg-paper border border-[var(--line)]">
                <div className="text-[13px] text-[var(--text-muted)]">Passphrase aktif</div>
                <div className="text-[15px] font-semibold text-navy mt-1">
                  {sandbox.profile.passphrase}
                </div>
              </div>

              <form onSubmit={handlePassUpdate} className="space-y-4">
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
                      className={`mt-2 text-[13px] ${passMsg.ok ? 'text-success' : 'text-danger'}`}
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
          </div>

          <div className="space-y-3">
            <h2 className="text-[20px] font-semibold text-navy">Praktikan</h2>
            <div className="glass p-6 md:p-8 space-y-2">
              <div className="text-[15px] font-semibold text-navy">{student.nama}</div>
              <div className="text-[13px] text-[var(--text-muted)]">NIM {student.nim}</div>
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
        <div className="glass p-6 space-y-2">
          <div className="text-[13px] text-[var(--text-muted)]">Total debit</div>
          <div className="text-[20px] font-semibold text-navy">{formatRupiah(totalDebit)}</div>
        </div>
        <div className="glass p-6 space-y-2">
          <div className="text-[13px] text-[var(--text-muted)]">Total kredit</div>
          <div className="text-[20px] font-semibold text-navy">{formatRupiah(totalKredit)}</div>
        </div>
        <div className="glass p-6 space-y-2">
          <div className="text-[13px] text-[var(--text-muted)]">Saldo deposit</div>
          <div className="text-[20px] font-semibold text-navy">
            {formatRupiah(sandbox.depositBalance)}
          </div>
        </div>
      </div>

      <div className="glass p-6 md:p-8 space-y-6">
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
              className={`min-h-[44px] px-4 rounded-sm text-[15px] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                ledgerFilter === tab.id
                  ? 'bg-paper text-navy font-semibold border border-navy'
                  : 'bg-transparent text-[var(--text-muted)] border border-[var(--line)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredLedger.length === 0 ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-[15px] text-[var(--text-muted)]">
              Belum ada mutasi pada kategori ini.
            </p>
            <button
              type="button"
              onClick={() => setLedgerFilter('ALL')}
              className="btn-secondary"
            >
              Tampilkan semua
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--line)] text-[13px] font-semibold text-[var(--text-muted)]">
                  <th className="py-3 pr-4">Tanggal</th>
                  <th className="py-3 px-3">Referensi</th>
                  <th className="py-3 px-3">KAP-KJS</th>
                  <th className="py-3 px-3">Masa</th>
                  <th className="py-3 px-3">Uraian</th>
                  <th className="py-3 px-3 text-right">Debit</th>
                  <th className="py-3 pl-3 text-right">Kredit</th>
                </tr>
              </thead>
              <tbody className="text-[15px]">
                {filteredLedger.map((entry) => (
                  <tr key={entry.id} className="border-b border-[var(--line)] last:border-b-0">
                    <td className="py-3 pr-4 text-[var(--text-muted)] whitespace-nowrap">
                      {entry.tanggal}
                    </td>
                    <td className="py-3 px-3 text-navy">{entry.referensi}</td>
                    <td className="py-3 px-3 text-[var(--text-muted)]">{entry.kapKjs}</td>
                    <td className="py-3 px-3 text-[var(--text-muted)]">{entry.masaPajak}</td>
                    <td className="py-3 px-3 text-navy">{entry.deskripsi}</td>
                    <td className="py-3 px-3 text-right text-navy font-medium">
                      {entry.debit > 0 ? formatRupiah(entry.debit) : '-'}
                    </td>
                    <td className="py-3 pl-3 text-right text-success font-medium">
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
