# CoreTXS_Project

Web Simulator **Coretax DJP** (*Core Tax Administration System*) berbasis **React + TypeScript + Tailwind CSS** untuk praktikum Mata Kuliah Perpajakan (**PMK No. 81 Tahun 2024**, **PMK No. 131 Tahun 2024**, **PP No. 58 Tahun 2023**, **PER-10/PJ/2024**, **PER-11/PJ/2025**, dan **UU HPP**).

## Arsitektur 2 Lapisan
1. **Lapisan 1 — Gerbang Akses Terbatas (`Login NIM Seeder`) & Lobby Studi Kasus**:
   - Hanya NIM kelas terdaftar (`NIM`, `Nama`, `Kelas`) yang dapat masuk.
   - Mahasiswa dapat memilih **Preset Studi Kasus** atau mengisi **Studi Kasus Custom** sesuai soal dosen.
2. **Lapisan 2 — Ruang Simulator Coretax DJP**:
   - Profil WP & **Impersonate** (WP OP ↔ WP Badan/PT) + **Passphrase KO DJP**
   - **Buku Besar Wajib Pajak (*Taxpayer Ledger*)** Debit vs Kredit real-time
   - **e-Faktur PPN** (Nomor Faktur 17 digit otomatis, Kode `04` DPP Nilai Lain 11/12 × 12%, & *Prepopulated* Pajak Masukan)
   - **e-Bupot PPh 21** (TER PP 58/2023 & 5 Lapisan Tarif Progresif Pasal 17 UU HPP) + Unifikasi (PPh 23 & 4 ayat 2)
   - **SPT Lifecycle** (*Konsep -> Sign Passphrase -> Menunggu Pembayaran -> Dilaporkan + BPE ber-NIM*)
   - **Pembayaran** (*Kode Billing 15 Digit* & **Deposit Pajak `411618-100`**)

## Cara Menjalankan
```bash
npm install
npm run dev
```
