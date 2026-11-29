<?php

namespace Database\Seeders;

use App\Models\CaseStudy;
use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $students = [
            ['nim' => '250414010', 'nama' => 'Zaki Yusron Hasyimmi', 'kelas' => '2IF01', 'prodi' => 'Teknik Informatika', 'role' => 'student'],
            ['nim' => '250414001', 'nama' => 'Aulia Rahmawati', 'kelas' => '2IF01', 'prodi' => 'Teknik Informatika', 'role' => 'student'],
            ['nim' => '250414002', 'nama' => 'Bima Pratama Putra', 'kelas' => '2IF01', 'prodi' => 'Teknik Informatika', 'role' => 'student'],
            ['nim' => '250414003', 'nama' => 'Citra Dewi Lestari', 'kelas' => '2IF01', 'prodi' => 'Teknik Informatika', 'role' => 'student'],
            ['nim' => '250414004', 'nama' => 'Dimas Arya Nugroho', 'kelas' => '2IF01', 'prodi' => 'Teknik Informatika', 'role' => 'student'],
            ['nim' => '250414005', 'nama' => 'Nadia Safitri', 'kelas' => '2IF01', 'prodi' => 'Teknik Informatika', 'role' => 'student'],
            ['nim' => 'DOSEN001', 'nama' => 'Andryana S.E., M.Ak', 'kelas' => 'DOSEN', 'prodi' => 'Pengampu Perpajakan', 'role' => 'dosen'],
        ];

        foreach ($students as $row) {
            $row['email'] = strtolower($row['nim']) . '@fellow.lpkia.ac.id';
            $existing = Student::where('nim', $row['nim'])->first();
            if (!$existing || empty($existing->password)) {
                $row['password'] = Hash::make($row['nim']);
            }
            Student::updateOrCreate(['nim' => $row['nim']], $row);
        }

        $cases = [
            [
                'slug' => 'kasus-pt-tanjung-raya',
                'judul' => 'Kasus 1 — PT Tanjung Raya (PPN & Deposit)',
                'badge' => 'PPN & Deposit',
                'deskripsi' => 'Simulasi PKP Badan menerima Faktur Masukan Prepopulated, menerbitkan Faktur Keluaran Kode 04 (DPP Nilai Lain 11/12 x 12%), dan melunasi SPT Masa PPN Kurang Bayar memakai Saldo Deposit Pajak (411618-100).',
                'fokus_materi' => 'Impersonate PT, e-Faktur 17 Digit, SPT Masa PPN, Deposit Pajak',
                'initial_mode' => 'BADAN',
                'initial_deposit' => 10000000,
                'profile_json' => [
                    'namaOp' => 'Budi Santoso (Direktur / PIC)',
                    'npwpOp16' => '3273011205850001',
                    'ptkpStatus' => 'K/2',
                    'pekerjaanOp' => 'Direktur Operasional',
                    'namaBadan' => 'PT Tanjung Raya Nusantara',
                    'npwpBadan16' => '0123456789012000',
                    'nitku22' => '0123456789012000000001',
                    'klu' => '46511 — Perdagangan Besar Komputer & Perangkat Lunak',
                    'isPkp' => true,
                    'alamat' => 'Jl. Asia Afrika No. 88, Kota Bandung, Jawa Barat',
                    'passphrase' => 'PajakAman!2026',
                ],
                'seed_invoices_json' => [
                    [
                        'direction' => 'MASUKAN',
                        'kodeTransaksi' => '04',
                        'nomorFaktur' => '04002600000104512',
                        'tanggal' => '2026-11-12',
                        'masaPajak' => '11-2026',
                        'lawanNama' => 'PT Sinar Teknologi Persada',
                        'lawanNpwp' => '0245890123456000',
                        'uraianBarang' => 'Pengadaan Server Rack & Lisensi Cloud Enterprise',
                        'hargaJual' => 40000000,
                        'dppNilaiLain' => 36666667,
                        'tarifPpn' => 0.12,
                        'ppnNominal' => 4400000,
                        'status' => 'APPROVED',
                        'dikreditkan' => true,
                        'prepopulated' => true,
                    ],
                ],
                'seed_bupots_json' => [
                    [
                        'nomorBupot' => 'BP21-202611-0001',
                        'category' => 'PPH21_TER',
                        'tanggal' => '2026-11-25',
                        'masaPajak' => '11-2026',
                        'penerimaNama' => 'Hendra Wijaya',
                        'penerimaNpwp' => '3273051908880004',
                        'ptkpStatus' => 'K/3',
                        'terKategori' => 'C',
                        'tarifPersen' => 11,
                        'penghasilanBruto' => 30000000,
                        'pphTerutang' => 3300000,
                        'uraian' => 'Gaji & Tunjangan Tetap Masa November 2026 (TER C)',
                        'status' => 'TERBIT',
                    ],
                ],
                'is_active' => true,
            ],
            [
                'slug' => 'kasus-hendra-pph21',
                'judul' => 'Kasus 2 — Bapak Hendra (PPh 21 & TER)',
                'badge' => 'PPh 21 & OP',
                'deskripsi' => 'Studi kasus penghitungan PPh 21 karyawan tetap status K/3 (PTKP Rp72.000.000) dengan penghasilan neto setahun Rp750.000.000 menggunakan 5 lapisan tarif progresif Pasal 17 UU HPP serta pembanding TER bulanan.',
                'fokus_materi' => 'PTKP K/3, Tarif Progresif UU HPP, e-Bupot PPh 21, Kode Billing 15 Digit',
                'initial_mode' => 'OP',
                'initial_deposit' => 0,
                'profile_json' => [
                    'namaOp' => 'Hendra Kusuma',
                    'npwpOp16' => '3273051908880004',
                    'ptkpStatus' => 'K/3',
                    'pekerjaanOp' => 'VP Engineering (Pegawai Tetap)',
                    'namaBadan' => 'PT Inovasi Digital Pratama',
                    'npwpBadan16' => '0345678901234000',
                    'nitku22' => '0345678901234000000001',
                    'klu' => '62019 — Aktivitas Pemrograman Komputer Lainnya',
                    'isPkp' => true,
                    'alamat' => 'Jl. Dago Pakar Barat No. 14, Bandung',
                    'passphrase' => 'PajakAman!2026',
                ],
                'seed_invoices_json' => [],
                'seed_bupots_json' => [
                    [
                        'nomorBupot' => 'BP21-202611-0102',
                        'category' => 'PPH21_TER',
                        'tanggal' => '2026-11-25',
                        'masaPajak' => '11-2026',
                        'penerimaNama' => 'Hendra Kusuma',
                        'penerimaNpwp' => '3273051908880004',
                        'ptkpStatus' => 'K/3',
                        'terKategori' => 'C',
                        'tarifPersen' => 19,
                        'penghasilanBruto' => 62000000,
                        'pphTerutang' => 11780000,
                        'uraian' => 'Pemotongan PPh 21 Masa November (TER Kategori C)',
                        'status' => 'TERBIT',
                    ],
                ],
                'is_active' => true,
            ],
            [
                'slug' => 'kasus-ariel-tk3',
                'judul' => 'Kasus 3 — Bapak Ariel (TK/3 & Unifikasi)',
                'badge' => 'KUP & PTKP',
                'deskripsi' => 'Simulasi Wajib Pajak Orang Pribadi berstatus duda dengan 3 tanggungan sah (TK/3 PTKP Rp67.500.000), penerimaan Bukti Potong Unifikasi PPh 23, dan pelaporan SPT Tahunan OP.',
                'fokus_materi' => 'Status PTKP TK/3, e-Bupot Unifikasi PPh 23, SPT Tahunan OP',
                'initial_mode' => 'OP',
                'initial_deposit' => 2500000,
                'profile_json' => [
                    'namaOp' => 'Ariel Firmansyah',
                    'npwpOp16' => '3273090402840009',
                    'ptkpStatus' => 'TK/3',
                    'pekerjaanOp' => 'Konsultan Sistem Informasi (Pekerjaan Bebas)',
                    'namaBadan' => 'CV Karya Mandiri Solusi',
                    'npwpBadan16' => '0456789012345000',
                    'nitku22' => '0456789012345000000001',
                    'klu' => '70209 — Aktivitas Konsultasi Manajemen & IT',
                    'isPkp' => false,
                    'alamat' => 'Jl. Buah Batu No. 112, Kota Bandung',
                    'passphrase' => 'PajakAman!2026',
                ],
                'seed_invoices_json' => [],
                'seed_bupots_json' => [
                    [
                        'nomorBupot' => 'BPU-202611-0021',
                        'category' => 'PPH23',
                        'tanggal' => '2026-11-18',
                        'masaPajak' => '11-2026',
                        'penerimaNama' => 'Ariel Firmansyah',
                        'penerimaNpwp' => '3273090402840009',
                        'tarifPersen' => 2,
                        'penghasilanBruto' => 45000000,
                        'pphTerutang' => 900000,
                        'uraian' => 'Jasa Konsultasi Audit Keamanan Sistem (PPh Pasal 23 — 2%)',
                        'status' => 'TERBIT',
                    ],
                ],
                'is_active' => true,
            ],
        ];

        foreach ($cases as $c) {
            CaseStudy::updateOrCreate(['slug' => $c['slug']], $c);
        }
    }
}
