import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { SptReturn } from '../types/coretax';
import { useCoretax } from '../context/CoretaxContext';
import { formatRupiah } from '../utils/taxCalculator';

interface BpeModalProps {
  spt: SptReturn | null;
  onClose: () => void;
}

export const BpeModal: React.FC<BpeModalProps> = ({ spt, onClose }) => {
  const { student, sandbox } = useCoretax();

  if (!spt || !student || !sandbox) return null;

  const isBadan = spt.jenis === 'PPN_MASA' || sandbox.activeRole === 'BADAN';
  const wpNama = isBadan ? sandbox.profile.namaBadan : sandbox.profile.namaOp;
  const wpNpwp = isBadan ? sandbox.profile.npwpBadan16 : sandbox.profile.npwpOp16;

  return (
    <div className="fixed inset-0 z-50 bg-[#142143]/55 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xl">
        {/* Top Action Bar */}
        <div className="bg-[#142143] text-white px-6 py-4 flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#FFAF00]" />
            <span className="text-sm font-extrabold">Bukti Penerimaan Elektronik (BPE) — Simulasi</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFAF00] text-[#142143] text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable BPE Document */}
        <div className="p-6 sm:p-8 space-y-5">
          <div className="border-b-2 border-[#142143] pb-4 flex items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#1A5D94]">
                Direktorat Jenderal Pajak • Simulasi Edukasi Coretax
              </div>
              <h2 className="text-lg font-extrabold text-[#142143] mt-1">
                BUKTI PENERIMAAN ELEKTRONIK (BPE)
              </h2>
              <div className="text-xs font-mono font-bold text-slate-600 mt-0.5">
                Nomor Tanda Terima: {spt.bpeNomor ?? '-'}
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold border border-emerald-300 shrink-0">
              SPT DILAPORKAN
            </span>
          </div>

          {/* 1. Identitas Wajib Pajak (Dari Studi Kasus) */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#1A5D94]">
              Data Wajib Pajak (Studi Kasus: {sandbox.caseTitle})
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-slate-500">Nama Wajib Pajak</span>
              <span className="col-span-2 font-bold text-[#142143]">{wpNama}</span>

              <span className="text-slate-500">NPWP 16 Digit</span>
              <span className="col-span-2 font-mono font-bold text-[#142143]">{wpNpwp}</span>

              <span className="text-slate-500">Jenis SPT</span>
              <span className="col-span-2 font-semibold text-[#142143]">
                {spt.jenis.replace(/_/g, ' ')} (Masa {spt.masaPajak})
              </span>

              <span className="text-slate-500">Tanggal Lapor</span>
              <span className="col-span-2 font-semibold text-[#142143]">{spt.tanggalLapor ?? '-'}</span>

              <span className="text-slate-500">Status & Nominal</span>
              <span className="col-span-2 font-bold text-[#142143]">
                {spt.kurangBayar > 0
                  ? `Kurang Bayar ${formatRupiah(spt.kurangBayar)} — Lunas (${spt.metodePelunasan})`
                  : spt.kurangBayar < 0
                  ? `Lebih Bayar ${formatRupiah(Math.abs(spt.kurangBayar))} (Kompensasi)`
                  : 'Nihil (Rp0)'}
              </span>

              {spt.ntpn && (
                <>
                  <span className="text-slate-500">NTPN / Ref PBK</span>
                  <span className="col-span-2 font-mono font-bold text-[#1A5D94]">{spt.ntpn}</span>
                </>
              )}
            </div>
          </div>

          {/* 2. Identitas Praktikan (Dari Lapisan 1 Login NIM — Anti-Contek) */}
          <div className="rounded-xl bg-[#F4F5F7] border border-slate-300 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Identitas Praktikan Pengumpul Tugas (Lapisan 1 NIM)
              </div>
              <div className="font-extrabold text-[#142143] mt-0.5">
                {student.nama} — NIM {student.nim} (Kelas {student.kelas})
              </div>
            </div>
            <div className="text-[10px] font-bold px-2.5 py-1 rounded bg-[#142143] text-[#FFAF00]">
              TERVERIFIKASI KO DJP
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
