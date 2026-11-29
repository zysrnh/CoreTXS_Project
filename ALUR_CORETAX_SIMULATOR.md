# Konsep & Alur Sistem — Simulator Web Coretax DJP

Dokumen ini memaparkan arsitektur terbaru, sistem autentikasi, alur bisnis *end-to-end*, modul praktikum, serta fitur monitoring dosen pada aplikasi web **Simulator Coretax DJP** (*Core Tax Administration System*) sesuai **PMK Nomor 81 Tahun 2024**, **PMK Nomor 131 Tahun 2024**, dan **UU HPP**.

- **Penyusun**: Zaki Yusron Hasyimmi (`250414010` — Kelas `2IF01`)
- **Mata Kuliah**: Perpajakan (Dosen Pengampu: Andryana S.E., M.Ak)
- **Regulasi Acuan**: UU KUP / UU HPP, PMK 81/2024, PMK 131/2024, PP 58/2023, PMK 168/2023, PER-10/PJ/2024, PER-11/PJ/2025
- **Tech Stack**: **Laravel 11** (API & Auth) + **React 18 TypeScript** + **Tailwind CSS v3** + **MySQL (`coretax_simulator`)**
- **Tampilan & UI**: Palet **Azul Brant** (`#011E60` Navy, `#F2F1EF` Canvas, `#6A7FC0` Soft Blue, `#F7B700` Accent Gold) dengan desain flat dan *micro-animation* halus di seluruh halaman, modal, dan sidebar.

---

## 1. Perubahan Paradigma: DJP Online Lama vs Coretax (PMK 81/2024)

| Aspek | Sistem Lama (DJP Online) | Sistem Baru (Coretax / PMK 81/2024) |
| :--- | :--- | :--- |
| **Aplikasi** | Terpisah (*e-Reg, e-Filing, e-Billing, e-Faktur Desktop, e-Bupot*) | **1 Portal Terintegrasi** berbasis *Taxpayer Account Management (TAM)* |
| **Identitas WP** | NPWP 15 digit | **NIK = NPWP 16 digit** (OP), `0` + 15 digit (Badan), & **NITKU 22 digit** (Cabang) |
| **Akses WP Badan** | Login langsung pakai NPWP & password perusahaan | Login pakai **akun pribadi pengurus/PIC**, lalu memakai fitur **`Impersonate`** ke akun PT |
| **Tanda Tangan** | EFIN & Sertifikat Elektronik Desktop | **Kode Otorisasi DJP (KO DJP) + `Passphrase`** (terpisah dari password login) |
| **Nomor Faktur** | PKP wajib minta jatah NSFP manual lewat e-Nofa (16 digit) | **Nomor Faktur 17 digit otomatis** dari sistem saat faktur di-*approve* (tanpa e-Nofa) |
| **Data SPT** | Input manual / impor ulang (*re-keying*) | **Prepopulated** otomatis dari e-Faktur & e-Bupot masuk ke **Konsep SPT** saat **Posting** |
| **Pembayaran** | Buat Billing manual per KAP/KJS (rawan salah setor -> perlu PbK) | **Kode Billing Otomatis** dari tagihan SPT + fitur baru **Deposit Pajak (`411618-100`)** |
| **Jatuh Tempo** | Tanggal setor PPh terpecah (ada tgl 10 & tgl 15) | **PPh Masa**: setor diseragamkan **tgl 15**, lapor **tgl 20** bulan berikutnya. **PPN (PKP umum)**: setor & lapor tetap **akhir bulan berikutnya** |
| **Pemantauan** | Cek riwayat setoran & SPT terpencar per modul | **Buku Besar Wajib Pajak (*Taxpayer Ledger*)**: posisi Debit vs Kredit real-time |

---

## 2. Arsitektur Aplikasi & Sistem Autentikasi 2 Role

Aplikasi dibangun menggunakan arsitektur **Fullstack Laravel 11 + React SPA + MySQL** sehingga seluruh progres mahasiswa, studi kasus dari dosen, dan arsip BPE tersimpan permanen di database.

### A. Autentikasi & Pemisahan Tampilan (2 Role)
1. **Role Mahasiswa (`mahasiswa`) — Ruang Simulasi Coretax**:
   - Login via **Google OAuth (`@fellow.lpkia.ac.id`)** dengan pembatasan domain (`hd=fellow.lpkia.ac.id`) dan validasi *whitelist* terhadap tabel `students` di database.
   - Mendukung login alternatif menggunakan **Email Fellow + Password**.
   - Setelah masuk, mahasiswa memilih studi kasus aktif dari **Lobby / Sidebar Studi Kasus** dan mengerjakan simulasi lengkap pada ruang Coretax (**Beranda** s.d. **Pembayaran**).
2. **Role Dosen (`dosen`) — Khusus Monitoring & Kelola Kasus**:
   - Login menggunakan akun dosen terdaftar dan langsung diarahkan ke tampilan ringkas **Monitoring & Kasus** (tanpa menu simulasi pajak mahasiswa agar fokus pada pengecekan).
   - Fungsinya khusus untuk **pengecekan progres mahasiswa**, melihat **arsip SPT/BPE hasil pengerjaan**, serta **mengelola bank soal studi kasus** (tambah, edit, arsip).

### B. Pemetaan Penyesuaian Akademik (Coretax Asli vs Simulator)

| Komponen di Coretax DJP Asli | Penyesuaian di Simulator Kampus | Tujuan Akademik |
| :--- | :--- | :--- |
| **Portal Terbuka DJP** | **Login `@fellow.lpkia.ac.id` + Whitelist Kelas** | Membatasi akses khusus mahasiswa dan dosen kelas perpajakan yang terdaftar di database. |
| **1 Akun Tetap per Wajib Pajak** | **Studi Kasus Dinamis (CRUD Dosen + Kasus Custom)** | Dosen dapat menambah, mengedit, atau mengarsipkan skenario soal (OP maupun Badan) sesuai pertemuan/ujian. |
| **NIK KTP Asli sebagai NPWP 16 Digit** | **NPWP Simulasi 16 Digit Studi Kasus** | Menjaga privasi data pribadi mahasiswa sambil tetap menampilkan format 16 digit & NITKU 22 digit standar Coretax. |
| **Impersonate Perusahaan Nyata** | **Mode OP (PIC) ↔ Mode Badan (PT)** sesuai studi kasus | Mahasiswa mempraktikkan perpindahan peran pengurus ke Wajib Pajak Badan dalam satu portal. |
| **KO DJP Resmi KPP** | **Passphrase Simulasi di Menu Profil Pajak** | Melatih pemisahan antara kredensial login dan *Passphrase* penandatanganan dokumen perpajakan. |
| **Faktur Masukan & Bupot Vendor Nyata** | **Aksi "Simulasi Vendor / Lawan Transaksi"** | Mendemonstrasikan masuknya data **Prepopulated** (Faktur Masukan & Bupot) secara instan sesuai nominal kasus. |
| **Bank Persepsi & Arsip Permanen** | **Simulasi Bayar Lunas (NTPN 16 Karakter)** + **Reset Kasus** | Memperlihatkan efek langsung ke Buku Besar dan memungkinkan pengulangan latihan kapan saja. |
| **BPE Hanya Memuat Identitas WP** | **BPE Memuat Identitas WP Kasus + Identitas Praktikan (`Nama, NIM, Kelas`) + Model SPT (`Normal` / `Pembetulan`)** | Menjamin keaslian hasil kerja tiap mahasiswa saat dikumpulkan dan dinilai dosen. |

---

## 3. Alur End-to-End Sistem (Mahasiswa & Dosen)

```mermaid
flowchart TD
    A["Login Portal: Google OAuth (@fellow.lpkia.ac.id) / Email Fellow"] --> B{"Cek Role Akun"}
    B -->|"Dosen"| D1["Dashboard Dosen: Monitoring & Kasus"]
    D1 --> D2["CRUD Studi Kasus (Tambah / Edit / Arsipkan)"]
    D1 --> D3["Pantau Progres Mahasiswa (%, Tahap, Durasi, Terakhir Aktif) & Arsip BPE"]
    B -->|"Mahasiswa"| M1["Pilih Studi Kasus Aktif di Lobby / Sidebar"]
    M1 --> M2["Profil Pajak & Impersonate WP + Set Deposit Pajak (411618-100)"]
    M2 --> M3["Modul Hulu: Faktur Keluaran (17 Digit), Pajak Masukan, Bukti Potong 21, PPh Unifikasi"]
    M3 --> M4["Pelaporan SPT: Buat Konsep (Normal / Pembetulan) -> Posting -> Induk & Lampiran (Harta, Utang, Keluarga)"]
    M4 --> M5["Pembayaran: Kode Billing 15 Digit / Deposit Pajak -> Terbit BPE & Update Buku Besar"]
    M5 -.->|"Tersimpan otomatis ke MySQL"| D3
```

---

## 4. Rincian Menu & Modul Aplikasi

### A. Dashboard Dosen — `Monitoring & Kasus`
Khusus untuk akun **Dosen**, tersedia panel terpusat yang terdiri dari:
1. **Ringkasan KPI Kelas**: Total mahasiswa terdaftar, mahasiswa aktif mengerjakan, rata-rata progres kelas (`%`), dan total SPT dilaporkan.
2. **Manajemen Studi Kasus (CRUD)**: Menambah studi kasus baru (Nama Kasus, Jenis WP OP/Badan, NPWP 16 digit, Status PKP, PTKP, dan Deskripsi Soal), mengubah data kasus, serta mengarsipkan/mengaktifkan kembali kasus.
3. **Tabel Progres Mahasiswa**: Memantau tiap mahasiswa berdasarkan:
   - **Progres (%) & Langkah**: Dihitung otomatis dari 6 tonggak pengerjaan (*Setor Deposit Pajak* -> *Approve Faktur / Bupot* -> *Buat Konsep SPT* -> *Posting SPT* -> *Lunasi Billing / Deposit* -> *SPT Dilaporkan / BPE*).
   - **Tahap Saat Ini**: Badge status tahapan terakhir yang dicapai mahasiswa.
   - **Waktu Pengerjaan & Terakhir Aktif**: Menghitung durasi pengerjaan sesi (`created_at` hingga `updated_at`) serta stempel waktu aktivitas terakhir.
4. **Arsip SPT & BPE**: Daftar dokumen BPE hasil pelaporan mahasiswa yang tersimpan di tabel `spt_submissions`.

### B. Ruang Simulator Mahasiswa
Navigasi sidebar tersusun mengikuti alur kerja Coretax:
1. **Beranda**: Ringkasan profil pengguna aktif, saldo Deposit Pajak, tombol cepat *Mode Badan / OP*, *Simulasi Vendor*, *Reset Kasus*, dokumen aktif, dan aktivitas terbaru.
2. **Profil Pajak**: Informasi identitas WP studi kasus (NPWP 16 digit, NITKU 22 digit, KLU, status PKP, status KO DJP) serta pengaturan *Passphrase* tanda tangan elektronik.
3. **Buku Besar (*Taxpayer Ledger*)**: Mencatat posisi **Debit (Kewajiban Pajak)**, **Kredit (Setoran / Deposit)**, dan **Saldo** secara kronologis lengkap dengan referensi `BPE`, `ID Billing`, dan `NTPN`.
4. **Faktur Keluaran (e-Faktur PPN)**:
   - Input transaksi dengan Kode `04` (**DPP Nilai Lain `11/12 × Harga Jual` × `12%`** sesuai **PMK 131/2024**), Kode `01`, atau Kode `08`.
   - Setelah di-sign *Passphrase*, sistem menerbitkan **Nomor Faktur Pajak 17 digit otomatis** sesuai **PER-11/PJ/2025**.
5. **Pajak Masukan (*Prepopulated*)**: Mengelola faktur masukan dari lawan transaksi untuk ditetapkan statusnya (**Dikreditkan** / **Tidak Dikreditkan**).
6. **Bukti Potong 21 (e-Bupot PPh 21)**:
   - **Masa Jan–Nov (TER PP 58/2023 & PMK 168/2023)**: Kategori TER **A, B, atau C** otomatis sesuai status PTKP (`TK/0`–`K/3`).
   - **Masa Desember / Tahunan OP (UU HPP)**: Penghitungan PTKP dan 5 lapisan tarif progresif Pasal 17 (`5%`, `15%`, `25%`, `30%`, `35%`).
7. **PPh Unifikasi**: Pembuatan bukti potong **PPh Pasal 23** (`2%` Jasa / `15%` Dividen) dan **PPh Final Pasal 4 ayat (2)** (`10%` Sewa Tanah/Bangunan).
8. **Pelaporan SPT (Alur Input ala Coretax)**:
   - Mendukung **SPT Masa PPN**, **SPT Masa PPh 21/26**, dan **SPT Tahunan PPh OP**.
   - Tahapan input menyerupai Coretax asli:
     1. **Buat Konsep SPT** dengan pilihan **Model SPT**: `Normal` atau `Pembetulan`.
     2. **Posting SPT**: Menarik data prepopulated dari e-Faktur dan e-Bupot secara otomatis ke draf SPT.
     3. **Pengisian Induk SPT & Lampiran**: Tab **Induk SPT**, **Lampiran Harta**, **Lampiran Utang**, dan **Daftar Keluarga** (dengan format input nominal Rupiah otomatis berpemisah ribuan titik).
     4. **Bayar & Lapor**: Menandatangani dengan *Passphrase*, melunasi Kurang Bayar (via Billing atau Deposit), hingga status menjadi **`SPT Dilaporkan`** dan menerbitkan **BPE**.
9. **Pembayaran**: Pembuatan **Kode Billing 15 digit** mandiri (`411121-100` PPh 21, `411211-100` PPN, `411618-100` Deposit Pajak) serta simulasi pelunasan bank persepsi (**NTPN 16 karakter**).

---

## 5. Contoh Skenario Praktikum (Kasus 1 — PT Tanjung Raya)

1. **Login & Pilih Kasus**: Mahasiswa masuk dengan akun `@fellow.lpkia.ac.id` -> memilih **Kasus 1 — PT Tanjung Raya (PPN & Deposit)**.
2. **Top-Up Deposit Pajak**: *Impersonate* ke `PT Tanjung Raya` -> setor Deposit Pajak `411618-100` sebesar **Rp10.000.000** -> Buku Besar mencatat **Kredit Rp10.000.000**.
3. **Transaksi PPN (PMK 131/2024)**:
   - Terima Faktur Masukan *Prepopulated* harga jual `Rp40.000.000` -> DPP Nilai Lain `Rp36.666.667` -> PPN Masukan **Rp4.400.000** (*Dikreditkan*).
   - Buat Faktur Keluaran Kode `04` harga jual `Rp100.000.000` -> DPP Nilai Lain `Rp91.666.667` -> PPN Keluaran **Rp11.000.000** -> *Approve* -> terbit Nomor Faktur **17 digit**.
4. **Posting & Lapor SPT Masa PPN**:
   - Buat Konsep **SPT Masa PPN** (`Normal`) -> klik **Posting** -> PK `Rp11.000.000` − PM `Rp4.400.000` = **Kurang Bayar Rp6.600.000**.
   - Pilih **Lunasi dengan Deposit Pajak** -> Buku Besar mencatat Pemindahbukuan `Rp6.600.000` (sisa Deposit **Rp3.400.000**).
   - Terbit **BPE** atas nama `PT Tanjung Raya` dengan identitas praktikan (`Nama, NIM, Kelas`) serta keterangan model **`Normal`**.

---

## 6. Dasar Hukum & Referensi Regulasi Resmi

1. **UU No. 6 Tahun 1983** s.t.d.t.d. **UU No. 7 Tahun 2021 (UU HPP)**: Ketentuan Umum dan Tata Cara Perpajakan (KUP), PTKP, serta 5 lapisan tarif progresif PPh Orang Pribadi Pasal 17.
2. **PMK No. 81 Tahun 2024**: Ketentuan Perpajakan dalam Rangka Pelaksanaan Sistem Inti Administrasi Perpajakan (*Coretax*), mencakup NIK/NPWP 16 digit, *Impersonate*, *Passphrase* KO DJP, Deposit Pajak, penyeragaman jatuh tempo PPh Masa tgl 15, dan *Taxpayer Ledger*.
3. **PMK No. 131 Tahun 2024**: Perlakuan PPN tarif 12% untuk barang mewah serta **DPP Nilai Lain (11/12 dari harga jual)** dengan Kode Transaksi `04` untuk BKP/JKP non-mewah.
4. **PP No. 58 Tahun 2023 & PMK No. 168 Tahun 2023**: Skema Tarif Efektif Rata-Rata (**TER** Kategori A, B, C) untuk pemotongan PPh Pasal 21 masa Januari–November.
5. **PER-10/PJ/2024 & PER-11/PJ/2025**: Ketentuan KAP/KJS Deposit Pajak (`411618-100/200/300`) serta format **Nomor Faktur Pajak 17 digit** otomatis di Coretax tanpa permintaan NSFP e-Nofa manual.
