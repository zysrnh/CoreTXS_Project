# Konsep & Alur Sistem — Simulator Web Coretax DJP

Dokumen ini memaparkan rancangan konsep perpajakan, arsitektur akses 2 lapisan (*Gerbang Kelas* & *Ruang Simulator*), pemetaan penyesuaian akademik, alur bisnis *end-to-end*, serta skenario praktikum pada aplikasi web **Simulator Coretax DJP** (*Core Tax Administration System*) sesuai **PMK Nomor 81 Tahun 2024**, **PMK Nomor 131 Tahun 2024**, dan **UU HPP**.

- **Penyusun**: Zaki Yusron Hasyimmi (`250414010` — Kelas `2IF01`)
- **Mata Kuliah**: Perpajakan (Dosen Pengampu: Andryana S.E., M.Ak)
- **Regulasi Acuan**: UU KUP / UU HPP, PMK 81/2024, PMK 131/2024, PP 58/2023, PER-10/PJ/2024, PER-11/PJ/2025
- **Skema Akses 2 Lapisan**: **Lapisan 1** berupa gerbang akses terbatas via *Seeder* **`NIM, Nama, Kelas`** -> masuk **Lobby Pilih / Input Studi Kasus Custom** -> baru masuk **Lapisan 2 (Ruang Simulator Coretax)** sesuai studi kasus dari dosen.

---

## 1. Perubahan Paradigma: DJP Online Lama vs Coretax (PMK 81/2024)

| Aspek | Sistem Lama (DJP Online) | Sistem Baru (Coretax / PMK 81/2024) |
| :--- | :--- | :--- |
| **Aplikasi** | Terpisah (*e-Reg, e-Filing, e-Billing, e-Faktur Desktop, e-Bupot*) | **1 Portal Terintegrasi** berbasis *Taxpayer Account Management (TAM)* |
| **Identitas WP** | NPWP 15 digit | **NIK = NPWP 16 digit** (OP), `0` + 15 digit (Badan), & **NITKU 22 digit** (Cabang) |
| **Akses WP Badan** | Login langsung pakai NPWP & password perusahaan | Login pakai **NIK pribadi pengurus/PIC**, lalu memakai fitur **`Impersonate`** ke akun PT |
| **Tanda Tangan** | EFIN & Sertifikat Elektronik Desktop | **Kode Otorisasi DJP (KO DJP) + `Passphrase`** (terpisah dari password login) |
| **Nomor Faktur** | PKP wajib minta jatah NSFP manual lewat e-Nofa (16 digit) | **Nomor Faktur 17 digit otomatis** dari sistem saat faktur di-*approve* (tanpa e-Nofa) |
| **Data SPT** | Input manual / impor ulang (*re-keying*) | **Prepopulated** otomatis dari e-Faktur & e-Bupot masuk ke **Konsep SPT** |
| **Pembayaran** | Buat Billing manual per KAP/KJS (rawan salah setor -> perlu PbK) | **Kode Billing Otomatis** dari tagihan SPT + fitur baru **Deposit Pajak (`411618`)** |
| **Jatuh Tempo** | Tanggal setor PPh terpecah (ada tgl 10 & tgl 15) | **PPh Masa**: setor diseragamkan **tgl 15**, lapor **tgl 20** bulan berikutnya. **PPN (PKP umum)**: setor & lapor tetap **akhir bulan berikutnya** |
| **Pemantauan** | Cek riwayat setoran & SPT terpencar per modul | **Buku Besar Wajib Pajak (*Taxpayer Ledger*)**: posisi Debit vs Kredit real-time |

---

## 2. Pemetaan Penyesuaian: Coretax DJP Asli vs Simulator Kampus

Agar akses web terjaga khusus mahasiswa kelas, fleksibel mengikuti studi kasus apa pun dari dosen, dan aman secara privasi, berikut pemetaan penyesuaiannya:

| Komponen di Coretax DJP Asli | Diubah / Disesuaikan Menjadi (di Simulator) | Alasan Penyesuaian Akademik |
| :--- | :--- | :--- |
| **Portal Terbuka Langsung ke Login DJP** | **Lapisan 1: Gerbang Akses Terbatas Pakai NIM** (*Seeder* kelas: `NIM`, `Nama`, `Kelas`) -> **Lobby Studi Kasus** | Membatasi akses hanya untuk mahasiswa kelas terdaftar (`2IF01`) dan menyimpan identitas praktikan sebelum masuk ke ruang simulator. |
| **1 Akun Tetap per Wajib Pajak** | **Lobby Pilih Preset / Input Studi Kasus Custom** (bisa isi Nama WP OP/Badan, NPWP 16 digit soal, Status PKP, PTKP sesuai soal dosen) | Fleksibel jika dosen memberi studi kasus berbeda tiap pertemuan/ujian (misal *PT Tanjung Raya*, *Bapak Hendra*, atau soal baru lainnya). |
| **NIK KTP Asli sebagai NPWP 16 Digit** | **NPWP Simulasi 16 Digit Studi Kasus** (tanpa meminta NIK asli mahasiswa) | Menjaga privasi data pribadi (UU PDP) sambil tetap menampilkan format 16 digit & NITKU 22 digit standar Coretax. |
| **Impersonate Perusahaan Nyata (WP Badan)** | **Impersonate PT Sesuai Studi Kasus** yang dipilih/diinput di Lobby | Mahasiswa tetap merasakan alur asli login PIC lalu *Impersonate* ke WP Badan sesuai kasus soal. |
| **Sertifikat Elektronik / KO DJP Resmi KPP** | **Passphrase Simulasi di Menu Portal Saya** | Melatih pemisahan **Password Login** vs **Passphrase Tanda Tangan Dokumen** tanpa perlu pengajuan ke KPP asli. |
| **Faktur Masukan & Bupot dari Vendor Nyata** | **Tombol Aksi "Simulasi Lawan Transaksi"** (*Kirim Faktur Masukan / Bukti Potong*) | Mendemonstrasikan fitur **Prepopulated Data** secara instan sesuai nominal studi kasus. |
| **Setor Pajak via Bank Persepsi & Arsip Permanen** | **Tombol "Simulasikan Bayar Lunas" (NTPN 16 karakter)** + **Tombol "Reset Kasus"** | Memperlihatkan efek Billing & **Deposit Pajak** ke Buku Besar secara langsung, dan kasus bisa diulang/diganti kapan saja. |
| **BPE Hanya Memuat Identitas WP** | **BPE Memuat 2 Identitas**: Data **Wajib Pajak (Soal)** + Kop/Footer **Praktikan (`Nama, NIM, Kelas`)** | Memastikan keaslian hasil kerja tiap mahasiswa saat dikumpulkan (anti-contek meskipun studi kasus sekelas sama). |

---

## 3. Alur End-to-End 2 Lapisan di Simulator

```mermaid
flowchart TD
    G1["LAPISAN 1: Gerbang Akses Terbatas (Login NIM Seeder: NIM, Nama, Kelas)"] --> G2["Simpan Sesi Praktikan & Masuk Halaman Lobby Studi Kasus"]
    G2 --> G3{"Pilih Sumber Studi Kasus"}
    G3 -->|"Preset Soal Kelas"| L2["LAPISAN 2: Masuk Ruang Simulator Coretax (Sesuai Profil WP Kasus)"]
    G3 -->|"Input Studi Kasus Custom dari Dosen"| L2
    L2 --> M1["Portal Saya: Profil WP Kasus, Impersonate PT & Passphrase"]
    M1 --> M2["Hulu: e-Faktur PPN (17 Digit) & e-Bupot PPh (TER / UU HPP)"]
    M2 --> M3["Hilir: Auto-Drafting Konsep SPT -> Sign Passphrase"]
    M3 --> M4["Pelunasan: Kode Billing 15 Digit / Saldo Deposit Pajak (411618-100)"]
    M4 --> M5["Update Buku Besar Wajib Pajak & Cetak BPE (Identitas WP Kasus + Praktikan NIM)"]
```

---

## 4. Pemisahan Identitas: Praktikan (Akses) vs Wajib Pajak (Studi Kasus)

Untuk mencegah kebingungan antara identitas mahasiswa dan tokoh di dalam soal dosen, simulator memisahkan dua lapis data:

1. **Identitas Praktikan (Dari Lapisan 1 — Login NIM Seeder)**
   - Data tersimpan di *seeder* kelas: `NIM`, `Nama Lengkap`, `Kelas` (contoh: `250414010` | `Zaki Yusron Hasyimmi` | `2IF01`).
   - Fungsinya: **gerbang akses terbatas** (hanya NIM terdaftar yang bisa masuk), menampilkan badge praktikan di header, dan **tercetak otomatis di BPE / Bukti Pengerjaan** sebagai pengenal pengumpul tugas.
2. **Identitas Wajib Pajak (Dari Lobby Studi Kasus -> Masuk Lapisan 2 Simulator)**
   - **Mode Preset Studi Kasus**: tersedia beberapa kasus siap pakai (misal *PT Nusantara Digital* untuk latihan PPN + Deposit, atau *Bapak Hendra K/3* untuk latihan PPh 21 UU HPP).
   - **Mode Studi Kasus Custom (Soal Baru dari Dosen)**: mahasiswa cukup mengisi form ringkas di Lobby (*Nama WP OP/PIC, Nama WP Badan/PT, NPWP 16 digit simulasi, Status PKP, Status PTKP `TK/0`–`K/3`*) -> klik **Mulai Simulasi**, maka seluruh portal Coretax otomatis menyesuaikan profil soal tersebut!
3. **Simulasi Lawan Transaksi (*Vendor / Klien*)**
   - Di dalam ruang simulator tersedia aksi *"Kirim Faktur Masukan / Bukti Potong dari Lawan Transaksi"* dengan nominal yang juga bisa disesuaikan dengan soal dosen untuk menguji fitur **Prepopulated Data**.

---

## 5. Rincian 6 Modul Menu Utama & Logika Bisnis Pajak

### Modul 1 — Gerbang NIM, Lobby Studi Kasus, *Impersonate*, & Kode Otorisasi
- **Gerbang Login NIM (Akses Terbatas)**: Memvalidasi NIM terhadap daftar *seeder* kelas (`NIM`, `Nama`, `Kelas`) sebelum membuka Lobby.
- **Lobby Studi Kasus**: Memilih preset kasus atau membuat profil studi kasus *custom* sesuai soal dosen hari itu, lalu masuk ke Lapisan 2 (Ruang Simulator Coretax).
- **Impersonate & Passphrase**: Berpindah antara WP OP (PIC) dan WP Badan (PT) sesuai studi kasus, serta meminta **Passphrase** terpisah setiap kali mengesahkan dokumen pajak.

### Modul 2 — Portal Saya (*Taxpayer Account*) & Buku Besar Wajib Pajak
- **Profil Administrasi WP**: Menampilkan profil WP sesuai studi kasus (NPWP 16 digit, NITKU 22 digit, KLU, status PKP, status KO DJP) serta penanda aktif identitas praktikan (`NIM / Kelas`).
- **Buku Besar Wajib Pajak (*Taxpayer Ledger*)**:
  - Menampilkan posisi hak dan kewajiban pajak di hadapan DJP secara kronologis (*bukan jurnal akuntansi komersial perusahaan*).
  - Kolom pencatatan: `Tanggal`, `Nomor Referensi (BPE / ID Billing / NTPN)`, `KAP - KJS`, `Masa Pajak`, `Uraian Transaksi`, `Debit (Kewajiban Pajak)`, `Kredit (Setoran / Hak Pajak)`, `Saldo`.
  - Kartu ringkasan atas: **Total Kewajiban (Debit)**, **Total Pembayaran (Kredit)**, dan **Saldo Deposit Pajak (`KAP 411618-100`)**.

### Modul 3 — e-Faktur PPN (*Faktur Keluaran 17 Digit & Prepopulated Masukan*)
- **Faktur Pajak Keluaran (PK)**: Input identitas pembeli, kode transaksi (`04` DPP Nilai Lain untuk barang/jasa umum non-mewah, `01` penyerahan normal/barang mewah, `08` dibebaskan), barang/jasa, dan harga jual.
  - Sesuai **PMK 131/2024**: transaksi non-mewah menggunakan **Kode `04`** dengan rumus **DPP Nilai Lain (`11/12 × Harga Jual`) × Tarif `12%`** (efektif `11%`), sedangkan barang mewah dikenakan `12%` penuh.
  - Sesuai **PER-11/PJ/2025**: setelah di-sign *Passphrase*, sistem menerbitkan **Nomor Faktur Pajak 17 digit otomatis** (`2 digit Kode Transaksi` + `2 digit Status` + `13 digit NSFP`) tanpa perlu minta jatah e-Nofa manual.
- **Pajak Masukan (*Prepopulated*)**: Daftar faktur dari lawan transaksi yang masuk otomatis; WP memilih status **Dikreditkan** atau **Tidak Dikreditkan** untuk otomatis terbawa ke SPT Masa PPN.

### Modul 4 — e-Bupot & Kalkulator Pajak Penghasilan (`TER PP 58/2023` & `UU HPP`)
- **e-Bupot PPh Pasal 21**:
  1. **Masa Januari – November (Skema TER — PP 58/2023 & PMK 168/2023)**: Otomatis menentukan Kategori TER (**A, B, atau C**) dari status PTKP (`TK/0` s.d. `K/3`) dan mengalikan penghasilan bruto dengan tarif efektif masa.
  2. **Masa Desember / SPT Tahunan OP (Tarif Progresif Pasal 17 UU HPP)**:
     - Hitung PTKP (`WP Pribadi Rp54.000.000` + `Kawin Rp4.500.000` + `Tanggungan garis lurus maks. 3 × Rp4.500.000`).
     - Hitung `PKP = Penghasilan Neto Setahun - PTKP` lalu terapkan 5 lapisan tarif progresif (`5%`, `15%`, `25%`, `30%`, `35%`).
- **e-Bupot Unifikasi**: Pemotongan **PPh Pasal 23** (2% Jasa / 15% Dividen) dan **PPh Final Pasal 4 ayat (2)** (10% Sewa Tanah/Bangunan).

### Modul 5 — Pelaporan SPT (*Tax Return Lifecycle*)
Mencakup **SPT Masa PPN** (jatuh tempo akhir bulan berikutnya), **SPT Masa PPh Pasal 21/26** (setor tgl 15, lapor tgl 20), dan **SPT Tahunan PPh OP** dengan siklus status berurutan:
1. **`Konsep SPT`**: Sistem menarik (*auto-populate*) data dari e-Faktur & e-Bupot menjadi draf SPT otomatis.
2. **`Menunggu Pembayaran`**: Terbentuk otomatis jika hasil hitungan **Kurang Bayar** saat menekan *Bayar & Lapor* (otomatis menerbitkan tagihan Kode Billing).
3. **`SPT Dilaporkan`**: Status akhir setelah SPT Nihil/Lebih Bayar disahkan atau tagihan Kurang Bayar dilunasi, yang langsung menerbitkan **BPE (Bukti Penerimaan Elektronik)** mencantumkan **Wajib Pajak Studi Kasus** beserta **Identitas Praktikan (`Nama, NIM, Kelas`)**.

### Modul 6 — Pembayaran (*Kode Billing 15 Digit & Deposit Pajak*)
- **Pembuatan Kode Billing**: Billing otomatis dari tagihan SPT maupun billing mandiri (`411121-100` PPh 21, `411211-100` PPN Dalam Negeri, `411618-100` Deposit Pajak Umum).
- **Pelunasan Simulasi**:
  - **Kanal Persepsi Simulasi**: Menerbitkan **NTPN 16 karakter** -> mencatat posisi **Kredit** di Buku Besar -> melunasi SPT.
  - **Deposit Pajak (`411618-100`)**: WP menyetor saldo di awal, lalu memilih *"Lunasi dengan Deposit Pajak"* saat lapor SPT sehingga terjadi **Pemindahbukuan** otomatis di Buku Besar.

---

## 6. Ilustrasi Contoh Kasus & Skenario Praktikum Mahasiswa

### Contoh Alur Data Nyata (*Walk-Through* Demo 2 Lapisan):
1. **Lapisan 1 — Gerbang NIM & Lobby Kasus**: Mahasiswa login memakai NIM (`250414010` — Zaki Yusron Hasyimmi, `2IF01`) -> masuk Lobby -> memilih/input studi kasus **`PT Tanjung Raya`** (PKP) -> klik *Mulai Simulasi*.
2. **Top-Up Deposit & Transaksi PPN (Kode `04` — PMK 131/2024)**:
   - *Impersonate* `PT Tanjung Raya` -> Top-up Deposit Pajak `411618-100` sebesar **Rp10.000.000** -> di Buku Besar masuk **Kredit Rp10.000.000**.
   - Terima **Faktur Masukan Prepopulated** harga jual Rp40.000.000 -> DPP Nilai Lain Rp36.666.667 -> PPN Masukan `12%` = **Rp4.400.000** (*Dikreditkan*).
   - Buat **Faktur Keluaran Kode `04`** harga jual Rp100.000.000 -> DPP Nilai Lain (`11/12 × 100 jt` = Rp91.666.667) -> PPN Keluaran `12%` = **Rp11.000.000** -> Sign *Passphrase* -> Terbit Nomor Faktur **17 digit**.
3. **SPT Masa PPN, Pelunasan Deposit & Cetak BPE**:
   - Buat **Konsep SPT Masa PPN**: PK **Rp11.000.000** − PM **Rp4.400.000** = **Kurang Bayar Rp6.600.000**.
   - Pilih **"Lunasi dengan Deposit Pajak"** -> Buku Besar mencatat **Debit Rp6.600.000** dan **Kredit Pemindahbukuan Rp6.600.000** (sisa saldo deposit **Rp3.400.000**).
   - Status berubah menjadi **`SPT Dilaporkan`** -> terbit **BPE** atas nama Wajib Pajak **`PT Tanjung Raya`** dengan keterangan *Dikerjakan oleh: Zaki Yusron Hasyimmi (`250414010` — `2IF01`)*.

### Checklist 3 Skenario Praktikum (*Guided Sandbox*):
1. **Skenario 1 — Akses NIM, Lobby Kasus & Deposit Pajak**: Login NIM -> pilih/input studi kasus -> Impersonate PT kasus -> setor Deposit Pajak -> cek saldo di Buku Besar.
2. **Skenario 2 — Alur Lengkap PPN (PMK 131/2024)**: Terima Faktur Masukan *Prepopulated* -> buat Faktur Keluaran Kode `04` (17 digit) -> lapor SPT Masa PPN Kurang Bayar pakai Deposit -> cetak BPE.
3. **Skenario 3 — PPh 21 (TER vs UU HPP)**: Pilih/input kasus OP di Lobby -> buat Bukti Potong PPh 21 -> bandingkan hitungan masa (TER) vs tahunan (5 lapisan Pasal 17 UU HPP) -> lunasi via Kode Billing 15 digit -> verifikasi Buku Besar seimbang.

---

## 7. Dasar Hukum & Referensi Regulasi Resmi

1. **UU No. 6 Tahun 1983** s.t.d.t.d. **UU No. 7 Tahun 2021 (UU HPP)**: Ketentuan Umum dan Tata Cara Perpajakan (KUP), PTKP, serta 5 lapisan tarif progresif PPh Orang Pribadi Pasal 17.
2. **PMK No. 81 Tahun 2024**: Ketentuan Perpajakan dalam Rangka Pelaksanaan Sistem Inti Administrasi Perpajakan (*Coretax*), mencakup NIK/NPWP 16 digit, *Impersonate*, *Passphrase* KO DJP, Deposit Pajak, penyeragaman jatuh tempo PPh Masa tgl 15, dan *Taxpayer Ledger*.
3. **PMK No. 131 Tahun 2024**: Perlakuan PPN tarif 12% untuk barang mewah serta **DPP Nilai Lain (11/12 dari harga jual)** dengan Kode Transaksi `04` untuk BKP/JKP non-mewah.
4. **PP No. 58 Tahun 2023 & PMK No. 168 Tahun 2023**: Skema Tarif Efektif Rata-Rata (**TER** Kategori A, B, C) untuk pemotongan PPh Pasal 21 masa Januari–November.
5. **PER-10/PJ/2024 & PER-11/PJ/2025**: Ketentuan KAP/KJS Deposit Pajak (`411618-100/200/300`) serta format **Nomor Faktur Pajak 17 digit** otomatis di Coretax tanpa permintaan NSFP e-Nofa manual.
