export type PtkpStatus = 'TK/0' | 'TK/1' | 'TK/2' | 'TK/3' | 'K/0' | 'K/1' | 'K/2' | 'K/3';

export type TaxpayerRoleMode = 'OP' | 'BADAN';

export type NavPageId =
  | 'dashboard'
  | 'portal-profil'
  | 'portal-ledger'
  | 'efaktur-keluaran'
  | 'efaktur-masukan'
  | 'ebupot-pph21'
  | 'ebupot-unifikasi'
  | 'spt'
  | 'pembayaran';

export interface StudentRecord {
  nim: string;
  email?: string;
  nama: string;
  kelas: string;
  prodi: string;
  role?: 'student' | 'dosen';
}

export interface TaxpayerProfile {
  namaOp: string;
  npwpOp16: string;
  ptkpStatus: PtkpStatus;
  pekerjaanOp: string;
  namaBadan: string;
  npwpBadan16: string;
  nitku22: string;
  klu: string;
  isPkp: boolean;
  alamat: string;
  passphrase: string;
  targetClass?: string;
  durationLimitMinutes?: number;
}

export interface CaseStudyPreset {
  id: string;
  judul: string;
  badge: string;
  deskripsi: string;
  fokusMateri: string;
  profile: TaxpayerProfile;
  initialDeposit: number;
  initialMode: TaxpayerRoleMode;
  targetClass?: string;
  durationLimitMinutes?: number;
  seedInvoices: Omit<TaxInvoice, 'id'>[];
  seedBupots: Omit<WithholdingSlip, 'id'>[];
}

export type InvoiceCode = '04' | '01' | '08';
export type InvoiceDirection = 'KELUARAN' | 'MASUKAN';
export type InvoiceStatus = 'DRAFT' | 'APPROVED';

export interface TaxInvoice {
  id: string;
  direction: InvoiceDirection;
  kodeTransaksi: InvoiceCode;
  nomorFaktur: string; // 17 digit when approved
  tanggal: string;
  masaPajak: string;
  lawanNama: string;
  lawanNpwp: string;
  uraianBarang: string;
  hargaJual: number;
  dppNilaiLain: number;
  tarifPpn: number; // 0.12 or 0
  ppnNominal: number;
  status: InvoiceStatus;
  dikreditkan: boolean; // relevant for MASUKAN
  prepopulated: boolean;
}

export type BupotCategory = 'PPH21_TER' | 'PPH21_TAHUNAN' | 'PPH23' | 'PPH4_AYAT2';

export interface WithholdingSlip {
  id: string;
  nomorBupot: string;
  category: BupotCategory;
  tanggal: string;
  masaPajak: string;
  penerimaNama: string;
  penerimaNpwp: string;
  ptkpStatus?: PtkpStatus;
  terKategori?: 'A' | 'B' | 'C';
  tarifPersen: number;
  penghasilanBruto: number;
  pphTerutang: number;
  uraian: string;
  status: 'DRAFT' | 'TERBIT';
}

export type SptKind = 'PPN_MASA' | 'PPH21_MASA' | 'PPH_TAHUNAN_OP';
export type SptStatus = 'KONSEP' | 'MENUNGGU_PEMBAYARAN' | 'DILAPORKAN';
export type SptModel = 'NORMAL' | 'PEMBETULAN';

export interface HartaItem {
  id: string;
  nama: string;
  tahun: string;
  nilai: number;
}

export interface UtangItem {
  id: string;
  pemberi: string;
  tahun: string;
  nilai: number;
}

export interface KeluargaItem {
  id: string;
  nama: string;
  nik: string;
  hubungan: string;
}

export interface SptReturn {
  id: string;
  jenis: SptKind;
  modelSpt?: SptModel;
  posted?: boolean;
  hartaList?: HartaItem[];
  utangList?: UtangItem[];
  keluargaList?: KeluargaItem[];
  masaPajak: string;
  tahunPajak: number;
  status: SptStatus;
  pajakKeluaran?: number;
  pajakMasukan?: number;
  penghasilanNeto?: number;
  ptkpNominal?: number;
  pkpNominal?: number;
  kreditPajak?: number;
  pajakTerutang: number;
  kurangBayar: number; // >0 kurang bayar, 0 nihil, <0 lebih bayar
  billingId?: string;
  ntpn?: string;
  bpeNomor?: string;
  tanggalLapor?: string;
  metodePelunasan?: 'BILLING' | 'DEPOSIT' | 'NIHIL_LB';
}

export interface BillingCode {
  id: string;
  kodeBilling: string; // 15 digit
  kap: string;
  kjs: string;
  uraianKap: string;
  masaPajak: string;
  nominal: number;
  tanggalBuat: string;
  jatuhTempo: string;
  status: 'BELUM_BAYAR' | 'LUNAS';
  ntpn?: string;
  linkedSptId?: string;
  isDepositTopUp?: boolean;
}

export interface LedgerEntry {
  id: string;
  tanggal: string;
  referensi: string;
  kapKjs: string;
  masaPajak: string;
  deskripsi: string;
  debit: number; // Kewajiban / Utang Pajak
  kredit: number; // Setoran / Hak Pajak / Deposit
  kategori: 'DEPOSIT' | 'PPN' | 'PPH21' | 'UNIFIKASI' | 'SPT';
}

export interface ActivityLog {
  id: string;
  waktu: string;
  judul: string;
  detail: string;
  tipe: 'info' | 'success' | 'warning';
}

export interface SandboxState {
  caseId: string;
  caseTitle: string;
  activeRole: TaxpayerRoleMode;
  profile: TaxpayerProfile;
  invoices: TaxInvoice[];
  bupots: WithholdingSlip[];
  spts: SptReturn[];
  billings: BillingCode[];
  ledger: LedgerEntry[];
  activities: ActivityLog[];
  depositBalance: number;
}
