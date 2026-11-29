import React, { useState } from 'react';
import { Building2, KeyRound, ShieldCheck, User } from 'lucide-react';
import { useCoretax } from '../context/CoretaxContext';
import { formatRupiah } from '../utils/taxCalculator';

interface PortalSayaPageProps {
  subView: 'profil' | 'ledger';
}

export const PortalSayaPage: React.FC<PortalSayaPageProps> = ({ subView }) => {
  const { student, sandbox, switchRole, updatePassphrase } = useCoretax();
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | 'DEPOSIT' | 'PPN' | 'PPH21'>('ALL');

  if (!student || !sandbox) return null;

  const handlePassUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 8) {
      setPassMsg('Passphrase minimal 8 karakter (kombinasi huruf besar, angka & simbol).');
      return;
    }
    updatePassphrase(newPass.trim());
    setNewPass('');
    setPassMsg('Passphrase Kode Otorisasi DJP berhasil diperbarui!');
  };

  if (subView === 'profil') {
    const { profile } = sandbox;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Taxpayer Profile Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#142143] text-[#FFAF00] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#142143]">Profil WP Badan (Impersonate)</h2>
                  <p className="text-xs text-slate-500">Taxpayer Account Management — Studi Kasus Aktif</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => switchRole('BADAN')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  sandbox.activeRole === 'BADAN'
                    ? 'bg-[#FFAF00] text-[#142143]'
                    : 'bg-[#F4F5F7] text-[#142143] hover:bg-slate-200'
                }`}
              >
                {sandbox.activeRole === 'BADAN' ? 'Sedang Aktif' : 'Impersonate PT'}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">Nama WP Badan</div>
                <div className="font-bold text-[#142143] mt-0.5">{profile.namaBadan}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">NPWP 16 Digit</div>
                <div className="font-mono font-bold text-[#142143] mt-0.5">{profile.npwpBadan16}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">NITKU Cabang (22 Digit)</div>
                <div className="font-mono font-bold text-[#142143] mt-0.5">{profile.nitku22}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">Status PKP</div>
                <div className="font-bold text-emerald-700 mt-0.5">
                  {profile.isPkp ? 'PKP Aktif (Dapat Terbit e-Faktur)' : 'Non-PKP'}
                </div>
              </div>
              <div className="sm:col-span-2 p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">Klasifikasi Lapangan Usaha (KLU) & Alamat</div>
                <div className="font-semibold text-[#142143] mt-0.5">{profile.klu}</div>
                <div className="text-slate-500 mt-0.5">{profile.alamat}</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F4F5F7] text-[#1A5D94] flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#142143]">Profil WP Orang Pribadi (PIC)</h2>
                  <p className="text-xs text-slate-500">Akun pribadi pengurus/karyawan pada studi kasus</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => switchRole('OP')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  sandbox.activeRole === 'OP'
                    ? 'bg-[#142143] text-white'
                    : 'bg-[#F4F5F7] text-[#142143] hover:bg-slate-200'
                }`}
              >
                {sandbox.activeRole === 'OP' ? 'Sedang Aktif' : 'Gunakan WP OP'}
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">Nama WP OP</div>
                <div className="font-bold text-[#142143] mt-0.5">{profile.namaOp}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">NIK / NPWP 16 Digit</div>
                <div className="font-mono font-bold text-[#142143] mt-0.5">{profile.npwpOp16}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F7]">
                <div className="text-slate-400 text-[11px]">Status PTKP</div>
                <div className="font-extrabold text-[#1A5D94] mt-0.5">{profile.ptkpStatus}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Kode Otorisasi DJP (Passphrase) & Identitas Praktikan */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFAF00] text-[#142143] flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#142143]">Kode Otorisasi DJP (Passphrase)</h2>
                <p className="text-xs text-slate-500">Sertifikat tanda tangan elektronik dokumen pajak</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F4F5F7] text-xs mb-4">
              <div className="text-slate-500">Passphrase aktif saat ini:</div>
              <div className="font-mono font-extrabold text-[#142143] text-sm mt-1">
                {sandbox.profile.passphrase}
              </div>
            </div>

            <form onSubmit={handlePassUpdate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Ubah Passphrase Simulasi</label>
                <input
                  type="text"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Minimal 8 karakter (contoh: Pajak2026!)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F7] border border-slate-200 font-semibold text-[#142143] focus:outline-none focus:bg-white focus:border-[#1A5D94]"
                />
              </div>
              {passMsg && <p className="text-xs font-semibold text-[#1A5D94]">{passMsg}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#142143] hover:bg-[#1A5D94] text-white font-bold cursor-pointer"
              >
                Simpan Passphrase Baru
              </button>
            </form>
          </div>

          <div className="bg-[#142143] text-white rounded-2xl p-6 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFAF00]">
              <ShieldCheck className="w-4 h-4" />
              IDENTITAS PRAKTIKAN (LAPISAN 1)
            </div>
            <div className="text-base font-extrabold">{student.nama}</div>
            <div className="text-xs text-slate-300">
              NIM: {student.nim} • Kelas {student.kelas} ({student.prodi})
            </div>
            <p className="text-[11px] text-slate-400 pt-2 border-t border-white/15">
              Identitas ini tidak berubah meskipun Anda mengganti studi kasus di Lobby, dan tercetak di BPE.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // SubView: Buku Besar Wajib Pajak (Taxpayer Ledger)
  const filteredLedger = sandbox.ledger.filter((l) => ledgerFilter === 'ALL' || l.kategori === ledgerFilter);
  const totalDebit = filteredLedger.reduce((s, l) => s + l.debit, 0);
  const totalKredit = filteredLedger.reduce((s, l) => s + l.kredit, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-500">Total Kewajiban (Sisi Debit)</div>
          <div className="text-xl font-extrabold text-red-700 mt-1">{formatRupiah(totalDebit)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-500">Total Setoran & Hak (Sisi Kredit)</div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">{formatRupiah(totalKredit)}</div>
        </div>
        <div className="bg-[#142143] text-white rounded-2xl p-5">
          <div className="text-xs font-semibold text-[#FFAF00]">Saldo Deposit Pajak (411618-100)</div>
          <div className="text-xl font-extrabold mt-1">{formatRupiah(sandbox.depositBalance)}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#142143]">Buku Besar Wajib Pajak (Taxpayer Ledger)</h2>
            <p className="text-xs text-slate-500">
              Catatan hak & kewajiban pajak di DJP secara real-time (bukan jurnal akuntansi komersial perusahaan).
            </p>
          </div>
          <div className="inline-flex bg-[#F4F5F7] p-1 rounded-full border border-slate-200 text-xs">
            {(['ALL', 'DEPOSIT', 'PPN', 'PPH21'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLedgerFilter(tab)}
                className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                  ledgerFilter === tab ? 'bg-[#142143] text-white' : 'text-slate-600'
                }`}
              >
                {tab === 'ALL' ? 'Semua' : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Referensi (BPE / NTPN)</th>
                <th className="py-2.5 px-3">KAP - KJS</th>
                <th className="py-2.5 px-3">Masa</th>
                <th className="py-2.5 px-3">Uraian Transaksi</th>
                <th className="py-2.5 px-3 text-right">Debit (Kewajiban)</th>
                <th className="py-2.5 px-3 text-right">Kredit (Setoran/Hak)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Belum ada mutasi pada kategori ini.
                  </td>
                </tr>
              ) : (
                filteredLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F4F5F7]">
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{entry.tanggal}</td>
                    <td className="py-3 px-3 font-mono text-[11px] font-bold text-[#142143]">{entry.referensi}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#1A5D94] font-bold">{entry.kapKjs}</td>
                    <td className="py-3 px-3 text-slate-500">{entry.masaPajak}</td>
                    <td className="py-3 px-3 font-medium text-[#142143]">{entry.deskripsi}</td>
                    <td className="py-3 px-3 text-right font-bold text-red-700">
                      {entry.debit > 0 ? formatRupiah(entry.debit) : '-'}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-700">
                      {entry.kredit > 0 ? formatRupiah(entry.kredit) : '-'}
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
};
