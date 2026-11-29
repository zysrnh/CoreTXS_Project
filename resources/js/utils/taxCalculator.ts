import { PTKP_TER_CATEGORY, PTKP_VALUES, TER_TABLES, UU_HPP_LAYERS } from '../data/taxRules';
import { InvoiceCode, PtkpStatus } from '../types/coretax';

export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  return amount < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

/** Format digit string/number with Indonesian dot thousand separators (e.g. 5000000 -> 5.000.000). */
export function formatThousands(value: string | number): string {
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('id-ID').format(Number(digits));
}

/** Strip all non-digit characters for clean numeric state storage. */
export function parseDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export interface PpnResult {
  hargaJual: number;
  dppNilaiLain: number;
  tarifPpn: number;
  ppnNominal: number;
  keterangan: string;
}

/**
 * Hitung PPN sesuai PMK No. 131 Tahun 2024:
 * - Kode 04 (Barang/Jasa Non-Mewah): DPP Nilai Lain = 11/12 x Harga Jual, PPN = 12% x DPP Nilai Lain (efektif 11%).
 * - Kode 01 (Penyerahan Barang Mewah / Tarif Penuh): DPP = Harga Jual, PPN = 12%.
 * - Kode 08 (Dibebaskan PPN): PPN = 0%.
 */
export function calculatePpn(hargaJual: number, kode: InvoiceCode): PpnResult {
  const cleanHarga = Math.max(0, Math.round(hargaJual));
  if (kode === '04') {
    const dppNilaiLain = Math.round((11 / 12) * cleanHarga);
    const ppnNominal = Math.round(dppNilaiLain * 0.12);
    return {
      hargaJual: cleanHarga,
      dppNilaiLain,
      tarifPpn: 0.12,
      ppnNominal,
      keterangan: 'DPP Nilai Lain (11/12 × Harga Jual) × 12% = Efektif 11% (PMK 131/2024)',
    };
  }
  if (kode === '01') {
    const ppnNominal = Math.round(cleanHarga * 0.12);
    return {
      hargaJual: cleanHarga,
      dppNilaiLain: cleanHarga,
      tarifPpn: 0.12,
      ppnNominal,
      keterangan: 'Tarif Penuh 12% atas Barang Mewah / PPnBM (PMK 131/2024)',
    };
  }
  return {
    hargaJual: cleanHarga,
    dppNilaiLain: cleanHarga,
    tarifPpn: 0,
    ppnNominal: 0,
    keterangan: 'Penyerahan Dibebaskan dari Pengenaan PPN (0%)',
  };
}

export interface TerCalculationResult {
  kategori: 'A' | 'B' | 'C';
  tarifPersen: number;
  pphTerutang: number;
}

export function calculatePph21Ter(brutoBulanan: number, ptkpStatus: PtkpStatus): TerCalculationResult {
  const cleanBruto = Math.max(0, Math.round(brutoBulanan));
  const kategori = PTKP_TER_CATEGORY[ptkpStatus];
  const table = TER_TABLES[kategori];
  const bracket = table.find((b) => cleanBruto <= b.maxBruto) ?? table[table.length - 1];
  return {
    kategori,
    tarifPersen: Number((bracket.rate * 100).toFixed(2)),
    pphTerutang: Math.round(cleanBruto * bracket.rate),
  };
}

export interface ProgressiveLayerResult {
  label: string;
  rate: number;
  taxableSlice: number;
  taxAmount: number;
}

export interface AnnualPph21Result {
  penghasilanNeto: number;
  ptkpNominal: number;
  pkpNominal: number;
  layers: ProgressiveLayerResult[];
  pphSetahun: number;
  estimasiPerBulan: number;
}

export function calculatePph21AnnualUuHpp(
  penghasilanNetoSetahun: number,
  ptkpStatus: PtkpStatus
): AnnualPph21Result {
  const neto = Math.max(0, Math.round(penghasilanNetoSetahun));
  const ptkpNominal = PTKP_VALUES[ptkpStatus];
  // Pembulatan PKP ke bawah dalam ribuan penuh sesuai Pasal 17 ayat (4) UU PPh
  const rawPkp = Math.max(0, neto - ptkpNominal);
  const pkpNominal = Math.floor(rawPkp / 1000) * 1000;

  const layers: ProgressiveLayerResult[] = UU_HPP_LAYERS.map((layer) => {
    const upper = layer.max === Infinity ? pkpNominal : Math.min(pkpNominal, layer.max);
    const taxableSlice = Math.max(0, upper - layer.min);
    const taxAmount = Math.round(taxableSlice * layer.rate);
    return {
      label: layer.label,
      rate: layer.rate,
      taxableSlice,
      taxAmount,
    };
  });

  const pphSetahun = layers.reduce((acc, item) => acc + item.taxAmount, 0);
  return {
    penghasilanNeto: neto,
    ptkpNominal,
    pkpNominal,
    layers,
    pphSetahun,
    estimasiPerBulan: Math.round(pphSetahun / 12),
  };
}
