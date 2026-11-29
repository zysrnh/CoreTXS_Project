import { PtkpStatus } from '../types/coretax';

export const PTKP_VALUES: Record<PtkpStatus, number> = {
  'TK/0': 54_000_000,
  'TK/1': 58_500_000,
  'TK/2': 63_000_000,
  'TK/3': 67_500_000,
  'K/0': 58_500_000,
  'K/1': 63_000_000,
  'K/2': 67_500_000,
  'K/3': 72_000_000,
};

export const PTKP_TER_CATEGORY: Record<PtkpStatus, 'A' | 'B' | 'C'> = {
  'TK/0': 'A',
  'TK/1': 'A',
  'K/0': 'A',
  'TK/2': 'B',
  'TK/3': 'B',
  'K/1': 'B',
  'K/2': 'B',
  'K/3': 'C',
};

export interface TerBracket {
  maxBruto: number; // inclusive, Infinity for top tier
  rate: number; // decimal e.g. 0.05 = 5%
}

/**
 * Ringkasan tabel Tarif Efektif Rata-Rata (TER) Bulanan PP No. 58 Tahun 2023 & PMK 168/2023.
 */
export const TER_TABLES: Record<'A' | 'B' | 'C', TerBracket[]> = {
  A: [
    { maxBruto: 5_400_000, rate: 0 },
    { maxBruto: 5_650_000, rate: 0.0025 },
    { maxBruto: 5_950_000, rate: 0.005 },
    { maxBruto: 6_300_000, rate: 0.0075 },
    { maxBruto: 6_750_000, rate: 0.01 },
    { maxBruto: 7_500_000, rate: 0.0125 },
    { maxBruto: 8_550_000, rate: 0.015 },
    { maxBruto: 9_650_000, rate: 0.0175 },
    { maxBruto: 10_050_000, rate: 0.02 },
    { maxBruto: 10_350_000, rate: 0.0225 },
    { maxBruto: 10_700_000, rate: 0.025 },
    { maxBruto: 11_050_000, rate: 0.03 },
    { maxBruto: 11_600_000, rate: 0.035 },
    { maxBruto: 12_500_000, rate: 0.04 },
    { maxBruto: 13_750_000, rate: 0.05 },
    { maxBruto: 15_100_000, rate: 0.06 },
    { maxBruto: 16_950_000, rate: 0.07 },
    { maxBruto: 19_750_000, rate: 0.08 },
    { maxBruto: 24_150_000, rate: 0.09 },
    { maxBruto: 26_450_000, rate: 0.1 },
    { maxBruto: 30_050_000, rate: 0.12 },
    { maxBruto: 35_400_000, rate: 0.14 },
    { maxBruto: 43_850_000, rate: 0.16 },
    { maxBruto: 56_300_000, rate: 0.19 },
    { maxBruto: 74_500_000, rate: 0.22 },
    { maxBruto: 125_000_000, rate: 0.25 },
    { maxBruto: 480_000_000, rate: 0.29 },
    { maxBruto: Infinity, rate: 0.34 },
  ],
  B: [
    { maxBruto: 6_200_000, rate: 0 },
    { maxBruto: 6_500_000, rate: 0.0025 },
    { maxBruto: 6_850_000, rate: 0.005 },
    { maxBruto: 7_300_000, rate: 0.0075 },
    { maxBruto: 9_200_000, rate: 0.01 },
    { maxBruto: 10_750_000, rate: 0.015 },
    { maxBruto: 11_250_000, rate: 0.02 },
    { maxBruto: 11_600_000, rate: 0.025 },
    { maxBruto: 12_600_000, rate: 0.03 },
    { maxBruto: 13_600_000, rate: 0.04 },
    { maxBruto: 14_950_000, rate: 0.05 },
    { maxBruto: 16_400_000, rate: 0.06 },
    { maxBruto: 18_450_000, rate: 0.07 },
    { maxBruto: 21_850_000, rate: 0.08 },
    { maxBruto: 26_000_000, rate: 0.09 },
    { maxBruto: 30_700_000, rate: 0.11 },
    { maxBruto: 37_100_000, rate: 0.14 },
    { maxBruto: 45_750_000, rate: 0.16 },
    { maxBruto: 59_500_000, rate: 0.19 },
    { maxBruto: 78_000_000, rate: 0.22 },
    { maxBruto: 125_000_000, rate: 0.25 },
    { maxBruto: 480_000_000, rate: 0.29 },
    { maxBruto: Infinity, rate: 0.34 },
  ],
  C: [
    { maxBruto: 6_600_000, rate: 0 },
    { maxBruto: 6_950_000, rate: 0.0025 },
    { maxBruto: 7_350_000, rate: 0.005 },
    { maxBruto: 7_800_000, rate: 0.0075 },
    { maxBruto: 8_850_000, rate: 0.01 },
    { maxBruto: 9_800_000, rate: 0.0125 },
    { maxBruto: 10_950_000, rate: 0.015 },
    { maxBruto: 11_200_000, rate: 0.0175 },
    { maxBruto: 12_050_000, rate: 0.02 },
    { maxBruto: 12_950_000, rate: 0.03 },
    { maxBruto: 14_150_000, rate: 0.04 },
    { maxBruto: 15_550_000, rate: 0.05 },
    { maxBruto: 17_050_000, rate: 0.06 },
    { maxBruto: 19_500_000, rate: 0.07 },
    { maxBruto: 22_700_000, rate: 0.08 },
    { maxBruto: 26_600_000, rate: 0.09 },
    { maxBruto: 31_450_000, rate: 0.11 },
    { maxBruto: 38_900_000, rate: 0.14 },
    { maxBruto: 47_500_000, rate: 0.16 },
    { maxBruto: 62_000_000, rate: 0.19 },
    { maxBruto: 81_000_000, rate: 0.22 },
    { maxBruto: 125_000_000, rate: 0.25 },
    { maxBruto: 480_000_000, rate: 0.29 },
    { maxBruto: Infinity, rate: 0.34 },
  ],
};

export interface KapKjsOption {
  kap: string;
  kjs: string;
  label: string;
  kategori: 'DEPOSIT' | 'PPN' | 'PPH21' | 'UNIFIKASI';
}

export const KAP_KJS_OPTIONS: KapKjsOption[] = [
  { kap: '411618', kjs: '100', label: 'Deposit Pajak Umum (PMK 81/2024 & PER-10/PJ/2024)', kategori: 'DEPOSIT' },
  { kap: '411211', kjs: '100', label: 'PPN Dalam Negeri Masa', kategori: 'PPN' },
  { kap: '411121', kjs: '100', label: 'PPh Pasal 21 Masa', kategori: 'PPH21' },
  { kap: '411124', kjs: '104', label: 'PPh Pasal 23 Jasa (Unifikasi)', kategori: 'UNIFIKASI' },
  { kap: '411128', kjs: '403', label: 'PPh Final Pasal 4 ayat (2) Sewa Tanah/Bangunan', kategori: 'UNIFIKASI' },
  { kap: '411125', kjs: '200', label: 'PPh Pasal 29 Orang Pribadi (Tahunan)', kategori: 'PPH21' },
];

export const UU_HPP_LAYERS = [
  { label: 'Lapisan I (s.d. Rp60 jt)', min: 0, max: 60_000_000, rate: 0.05 },
  { label: 'Lapisan II (> Rp60 jt s.d. Rp250 jt)', min: 60_000_000, max: 250_000_000, rate: 0.15 },
  { label: 'Lapisan III (> Rp250 jt s.d. Rp500 jt)', min: 250_000_000, max: 500_000_000, rate: 0.25 },
  { label: 'Lapisan IV (> Rp500 jt s.d. Rp5 M)', min: 500_000_000, max: 5_000_000_000, rate: 0.3 },
  { label: 'Lapisan V (> Rp5 M)', min: 5_000_000_000, max: Infinity, rate: 0.35 },
] as const;
