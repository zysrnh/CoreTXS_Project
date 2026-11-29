# DESIGN.md

Single source of truth untuk semua UI di project ini (Coretax DJP Academic Simulator). Baca seluruh file sebelum menulis atau mengubah kode UI apa pun.

## 0. Aturan wajib untuk AI

1. Hanya pakai token, komponen, dan aturan yang ada di file ini. Jangan menambah warna, font, ukuran, shadow, radius, atau library baru.
2. Kalau sesuatu tidak diatur di sini, pilih yang paling dekat dengan token yang ada. Jangan mengarang gaya baru.
3. Jangan menambah teks, label, badge, icon, atau section yang tidak diminta secara eksplisit.
4. Jangan ubah logic, route, atau struktur data saat diminta mengubah tampilan.
5. Kalau ada konflik antara permintaan dan file ini, ikuti file ini lalu sebutkan konfliknya dalam satu kalimat.
6. Semua halaman (login, studi kasus, dan seterusnya) memakai bahasa visual yang sama. Tidak boleh ada halaman yang tampil seperti produk lain.

## 1. Arah visual

Referensi: dashboard fintech bergaya glassmorphism (FundFlow). Cirinya:

- Latar gradient lembut berwarna periwinkle, bukan warna solid.
- Konten di panel kaca translucent yang bertingkat: panel besar berisi tile kaca yang lebih kecil.
- Radius besar dan membulat. Tombol, input, tab, dan badge berbentuk pill.
- Tombol utama pill gelap (navy) dengan teks terang.
- Toggle segmented (mis. Preset | Custom) dalam satu kapsul.
- Avatar bulat berisi inisial.
- Hierarki jelas: judul dan angka besar, label kecil dan redup, ruang kosong lega.

Prinsip tambahan dari pemilik project:

- **Clean dan to the point.** Satu layar, satu tujuan, satu aksi utama.
- **Kata seminimal mungkin.** Kalau elemen masih jelas tanpa teks, hapus teksnya.
- **Tanpa dekorasi.** Tidak ada label, badge, atau icon yang tugasnya cuma menghias.

## 2. Warna (Horizonte Claro)

Empat warna inti. Semua turunan dibuat dari warna ini.

| Token | Hex | Fungsi |
|---|---|---|
| `--bg` | `#6A7FC0` | Warna dasar latar |
| `--navy` | `#011E60` | Teks, tombol utama, avatar |
| `--paper` | `#F2F1EF` | Input, segmen aktif, teks di atas navy |
| `--accent` | `#F7B700` | Satu aksen: fokus dan item terpilih |

Turunan yang diperbolehkan:

| Token | Nilai | Fungsi |
|---|---|---|
| `--bg-light` | `#AEBCEA` | Ujung terang gradient latar |
| `--bg-deep` | `#5A70B5` | Ujung gelap gradient latar |
| `--text` | `#011E60` | Teks utama |
| `--text-muted` | `rgba(1, 30, 96, 0.65)` | Teks sekunder dan label |
| `--line` | `rgba(1, 30, 96, 0.12)` | Pemisah |
| `--fill` | `rgba(1, 30, 96, 0.08)` | Latar kapsul toggle |
| `--glass` | `rgba(255, 255, 255, 0.55)` | Isi panel kaca |
| `--glass-tile` | `rgba(255, 255, 255, 0.6)` | Isi tile di dalam panel |
| `--glass-line` | `rgba(255, 255, 255, 0.65)` | Border kaca |
| `--paper-muted` | `rgba(242, 241, 239, 0.7)` | Teks sekunder di atas navy |

Warna status, **hanya** untuk validasi, feedback, dan badge status data:

| Token | Hex |
|---|---|
| `--danger` | `#B3261E` |
| `--success` | `#1E7A4C` |

Aturan pemakaian:

- Aksen kuning maksimal satu titik fokus per layar (item terpilih atau ring fokus). Bukan untuk latar besar.
- Gradient hanya boleh untuk latar halaman (bagian 3). Tidak ada gradient di tombol, panel, atau teks.
- Teks body harus berada di atas panel kaca atau `--paper`, bukan langsung di atas latar.

```css
:root {
  --bg: #6A7FC0;
  --bg-light: #AEBCEA;
  --bg-deep: #5A70B5;
  --navy: #011E60;
  --paper: #F2F1EF;
  --accent: #F7B700;

  --text: var(--navy);
  --text-muted: rgba(1, 30, 96, 0.65);
  --line: rgba(1, 30, 96, 0.12);
  --fill: rgba(1, 30, 96, 0.08);
  --glass: rgba(255, 255, 255, 0.55);
  --glass-tile: rgba(255, 255, 255, 0.6);
  --glass-line: rgba(255, 255, 255, 0.65);
  --paper-muted: rgba(242, 241, 239, 0.7);

  --danger: #B3261E;
  --success: #1E7A4C;

  --radius-shell: 36px;
  --radius-panel: 28px;
  --radius-tile: 20px;
  --radius-pill: 999px;

  --shadow-glass: 0 12px 40px rgba(1, 30, 96, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.7);
}
```

Tailwind (v3, `tailwind.config.js`):

```js
theme: {
  extend: {
    colors: {
      bg: 'var(--bg)',
      navy: 'var(--navy)',
      paper: 'var(--paper)',
      accent: 'var(--accent)',
      danger: 'var(--danger)',
      success: 'var(--success)',
    },
    borderRadius: {
      shell: 'var(--radius-shell)',
      panel: 'var(--radius-panel)',
      tile: 'var(--radius-tile)',
      pill: 'var(--radius-pill)',
    },
    fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
  },
}
```

Kalau project memakai Tailwind v4, daftarkan token yang sama lewat `@theme`.

## 3. Latar halaman

Satu-satunya gradient di project. Dipakai di semua halaman, termasuk login.

```css
body {
  min-height: 100vh;
  color: var(--text);
  background:
    radial-gradient(900px 600px at 0% 0%, rgba(255, 255, 255, 0.45), transparent 60%),
    radial-gradient(800px 600px at 100% 100%, rgba(1, 30, 96, 0.25), transparent 65%),
    linear-gradient(135deg, var(--bg-light) 0%, var(--bg) 55%, var(--bg-deep) 100%);
  background-attachment: fixed;
}
```

## 4. Semi glass

Dua level saja: panel dan tile. Tidak ada level ketiga.

```css
.glass {
  background: var(--glass);
  border: 1px solid var(--glass-line);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-glass);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  backdrop-filter: blur(24px) saturate(140%);
}

.glass-tile {
  background: var(--glass-tile);
  border: 1px solid var(--glass-line);
  border-radius: var(--radius-tile);
}

.glass-tile[aria-selected="true"] {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

@supports not (backdrop-filter: blur(1px)) {
  .glass { background: rgba(242, 241, 239, 0.94); }
}
```

- `.glass` untuk panel besar. `.glass-tile` hanya di dalam `.glass`.
- Kartu fitur dan rail navigasi (bagian 7) adalah permukaan solid `--navy`, bukan level kaca baru.
- Tile tidak diberi shadow. Hanya panel yang memakai `--shadow-glass`.

## 5. Tipografi

Font: **Plus Jakarta Sans** (400, 500, 600, 700). Fallback `system-ui, sans-serif`.

| Peran | Ukuran / Berat |
|---|---|
| Judul halaman | 32px / 700 |
| Judul tile atau section | 18px / 600 |
| Body | 15px / 400 |
| Label dan hint | 13px / 400, warna `--text-muted` |

- Sentence case. **Dilarang ALL CAPS**, letter-spacing lebar, dan italic.
- Maksimal tiga ukuran berbeda dalam satu panel.
- Deskripsi panjang di tile dibatasi 3 baris (`line-clamp-3`).

## 6. Layout dan spacing

- Skala spacing: 4, 8, 12, 16, 24, 32, 48. Tidak ada nilai lain.
- Halaman data: shell lebar maksimal 1280px, padding halaman 24px (desktop) dan 12px (mobile).
- Header halaman ada di dalam shell, di atas konten: judul di kiri, pill pengguna di kanan, jarak 24px ke konten.
- Padding panel 32px, padding tile 20px, jarak antar tile 16px.
- Grid tile: 3 kolom di desktop, 1 kolom di mobile.
- Tidak ada elemen yang bergantung pada hover.

## 7. Komponen

**Tombol utama**: pill, latar `--navy`, teks `--paper`, tinggi 48px, padding horizontal 32px. Hover: opacity 0.9. Hanya satu per layar. Di dalam form, lebar penuh.

**Tombol sekunder**: pill, latar `--glass-tile`, border `--glass-line`, teks `--navy`.

**Input**: pill, latar `rgba(242, 241, 239, 0.9)`, tanpa border, tinggi 48px, padding horizontal 20px. Fokus: ring 2px `--accent`. Placeholder `--text-muted`. Label hanya kalau placeholder tidak cukup.

**Toggle segmented (tab)**: kapsul pill berlatar `--fill` dengan padding 4px. Segmen aktif: latar `--paper`, teks `--navy`, berat 600. Segmen tidak aktif: teks `--text-muted`.

**Tile pilihan**: `.glass-tile`. Terpilih: `aria-selected="true"` (ring aksen). Baris data di dalam tile: label di kiri (`--text-muted`), nilai di kanan (`--text`, 600), dipisah `--line`.

**Pill pengguna**: pill `.glass-tile` berisi avatar bulat 32px (latar `--navy`, inisial `--paper`), nama, dan NIM dalam `--text-muted`. Tombol keluar ada di rail, bukan di pill.

**Rail navigasi**: kolom vertikal solid `--navy`, lebar 72px, radius `--radius-shell`, padding 12px. Menu di atas, keluar di bawah. Item berupa lingkaran 48px dengan icon 20px: aktif berlatar `--paper` dengan icon `--navy`, tidak aktif dengan icon `--paper-muted`. Setiap item wajib punya `aria-label` dan `title`. Di bawah 768px rail menjadi bar horizontal di bawah layar (fixed, radius pill, margin 12px).

**Kartu fitur**: permukaan solid `--navy`, radius `--radius-panel`, padding 24px, teks `--paper`. Label 13px `--paper-muted`, nilai 24px / 700. Tombol di dalamnya: pill `--paper` dengan teks `--navy`.

**Badge status**: pill kecil, teks saja, 13px. Hanya untuk status data nyata. Warna: `--accent` untuk aktif, `--success` untuk selesai, `--danger` untuk gagal.

**Tabel**: baris dipisah `--line`, tanpa zebra, tanpa border vertikal. Header 13px / 600, bukan caps.

**Modal**: panel `.glass` di tengah, overlay `rgba(1, 30, 96, 0.4)`. Satu aksi utama, satu tombol batal.

**Pesan error**: satu kalimat di bawah field, 13px, `--danger`. Sebut apa yang salah dan cara memperbaikinya.

**Empty state**: satu kalimat dan satu tombol aksi. Tanpa ilustrasi.

## 8. Icon

Default: **tanpa icon**.

Boleh hanya di dua tempat: (1) rail navigasi dashboard (bagian 14), dan (2) aksi kecil yang tidak punya ruang untuk teks (tutup, kembali, hapus di tabel). Satu set (Lucide), stroke 1.75, 20px, warna mengikuti teks. Setiap icon fungsional wajib punya `aria-label`.

Dilarang: icon di label, placeholder, badge, tile, judul, samping tombol utama, dan icon dekoratif. Avatar inisial bukan icon.

## 9. Copy (teks di UI)

- Judul pendek (1 sampai 3 kata). Tombol berupa kata kerja: "Masuk", "Mulai", "Simpan", "Cetak".
- Tidak ada subjudul penjelas, slogan, atau paragraf pengantar di layar fungsional.
- Tidak ada label kategori, nomor tahap, atau tag seperti "Lapisan 1", "Gerbang Kelas", "Mode X".
- Tidak mencantumkan kelas, mata kuliah, dosen, atau disclaimer di halaman kecuali diminta eksplisit.
- Tidak ada daftar langkah (1, 2, 3) yang menjelaskan cara pakai.
- Nama aksi konsisten di seluruh alur: tombol "Simpan" menghasilkan toast "Tersimpan".

## 10. Motion

- Hanya sebagai respons aksi: fokus, ganti tab, buka modal, submit. Durasi 150ms, ease-out.
- Tidak ada animasi masuk otomatis saat halaman dimuat, tidak ada hover effect pada tile.
- Hormati `prefers-reduced-motion`.

## 11. Aksesibilitas

- Fokus keyboard selalu terlihat (ring `--accent` 2px).
- Target sentuh minimal 44px.
- Teks di atas `--navy` memakai `--paper`.
- Jangan mengandalkan warna saja untuk status; selalu ada teks.

## 12. Halaman login

Harus terlihat satu keluarga dengan dashboard: latar gradient, panel kaca bulat, kontrol pill.

```
[ latar gradient, konten dipusatkan vertikal dan horizontal ]

  ┌─ .glass, lebar 420px, padding 32px ──────────┐
  │  Coretax Simulator          (judul 32px)      │
  │  ( NIM                                  )     │  <- input pill
  │  (               Masuk                  )     │  <- tombol utama pill
  └───────────────────────────────────────────────┘

  ┌─ .glass, lebar 420px, padding 20px, jarak 16px ┐
  │  Akun demo                  (13px, muted)      │
  │  (Z) Zaki   (A) Aulia   (B) Bima   (C) Citra   │  <- chip pill
  │  (D) Dimas  (N) Nadia   (A) Andryana           │
  └────────────────────────────────────────────────┘
```

Chip akun demo: pill `.glass-tile`, avatar inisial 28px, nama depan (nama lengkap kalau ada yang kembar). Klik chip langsung login sebagai akun itu lewat route login yang sama.

Dilarang di login: badge, subjudul, paragraf deskripsi, daftar langkah, footer, icon, disclaimer.

## 13. Akun demo

- Akun demo **berasal dari seeder dan tabel users**, bukan array hardcode di Blade, JS, atau controller.
- Seeder yang sudah ada dipakai ulang. Jangan membuat data paralel. Jangan mengarang nama atau NIM dari ingatan.
- Daftar chip dibaca dari database lewat controller login, diurutkan mahasiswa dulu lalu dosen.
- Hanya tampil jika `APP_ENV=local` atau `APP_DEMO_LOGIN=true`. Di production panel akun demo tidak dirender.
- Login lewat chip memakai alur autentikasi yang sama dengan form NIM. Tidak ada bypass.
- Kalau butuh penanda akun demo, pakai kolom yang sudah ada. Jangan menambah migration tanpa konfirmasi.

## 14. Dashboard (shell)

Referensi: dashboard dengan rail navigasi vertikal di kiri, header, satu kartu berwarna besar, lalu deretan tile rounded di bawahnya. Terapkan bentuknya, bukan isinya: tidak ada chart, daftar teman, peta, atau icon di tile.

```
[ latar gradient, padding 24px ]

┌─ .glass shell, radius 36px, padding 16px ─────────────────────────────┐
│ ┌────┐   Studi kasus                    ( (Z) nama pengguna  NIM )    │
│ │ ●  │                                                                │
│ │ ○  │   ┌─ kartu fitur (navy) ───────────────────────────────┐      │
│ │ ○  │   │ judul kasus terpilih                                │      │
│ │    │   │ status          deposit                 ( Mulai )   │      │
│ │    │   └─────────────────────────────────────────────────────┘      │
│ │ ◁  │   ( Preset | Custom )                                           │
│ └────┘   [tile]            [tile]            [tile]                    │
└───────────────────────────────────────────────────────────────────────┘
```

- Shell: `.glass` dengan radius `--radius-shell`, padding 16px, lebar maksimal 1280px, dipusatkan.
- Rail: di kiri shell, tinggi penuh shell. Menu hanya untuk route yang sudah ada, urutannya mengikuti alur aplikasi. Jangan membuat menu atau halaman baru. Item aktif mengikuti route saat ini. Tombol keluar di dasar rail.
- Area konten di kanan rail: padding 16px 24px, jarak antar blok 24px.
- Header: judul halaman di kiri, pill pengguna di kanan.
- Kartu fitur: menampilkan kasus yang sedang terpilih: judul (20px / 600), lalu status dan deposit sebagai pasangan label dan nilai. Tombol "Mulai" di kanan bawah kartu. Belum ada kasus terpilih: judul "Pilih studi kasus" dan tombol nonaktif (opacity 0.5).
- Tab Preset | Custom memakai toggle segmented, di bawah kartu fitur.
- Tile kasus: `.glass-tile`, judul 18px / 600 satu baris (truncate), deskripsi `line-clamp-3`, lalu baris label dan nilai yang sudah ada. Terpilih: `aria-selected="true"` (ring aksen).
- Panel kanan tidak dipakai, kecuali ada data nyata yang perlu ditampilkan (mis. riwayat pengerjaan). Kalau ada: kolom 320px berisi `.glass-tile`, baris dipisah `--line`.
- Halaman lain memakai shell dan rail yang sama. Hanya area konten yang berganti.

## 15. Checklist sebelum selesai

- [ ] Hanya warna dan token dari bagian 2 sampai 4
- [ ] Login dan dashboard terlihat satu keluarga (latar, panel, pill)
- [ ] Dashboard memakai shell, rail, dan kartu fitur sesuai bagian 14
- [ ] Icon hanya di rail dan aksi kecil, semuanya punya aria-label
- [ ] Gradient hanya di latar halaman
- [ ] Glass maksimal dua level (panel dan tile)
- [ ] Tidak ada ALL CAPS, label dekoratif, atau icon dekoratif
- [ ] Tidak ada teks yang bisa dihapus tanpa mengurangi fungsi
- [ ] Satu tombol utama dan satu titik aksen per layar
- [ ] Akun demo dibaca dari database dan hanya tampil di local atau demo
- [ ] Responsif sampai 360px dan fokus keyboard terlihat