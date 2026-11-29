import { InvoiceCode } from '../types/coretax';

function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

function randomAlphanum(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${randomAlphanum(4)}`;
}

/**
 * Format Nomor Faktur Pajak 17 digit Coretax (PER-11/PJ/2025):
 * 2 digit Kode Transaksi + 2 digit Status (00 Normal) + 13 digit NSFP (2 digit tahun + 11 digit seri).
 */
export function generateFakturNumber17(kodeTransaksi: InvoiceCode): string {
  return `${kodeTransaksi}0026${randomDigits(11)}`;
}

/** Kode Billing 15 digit standar DJP */
export function generateBillingCode15(): string {
  return `026${randomDigits(12)}`;
}

/** NTPN 16 karakter alfanumerik standar MPN G3 */
export function generateNtpn16(): string {
  return `NTPN${randomAlphanum(12)}`;
}

/** Nomor Bukti Penerimaan Elektronik (BPE) */
export function generateBpeNumber(): string {
  return `BPE-${randomDigits(6)}/CT/2026`;
}

/** Nomor Bukti Potong Unifikasi / PPh 21 */
export function generateBupotNumber(prefix: string): string {
  return `${prefix}-202611-${randomDigits(4)}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}
