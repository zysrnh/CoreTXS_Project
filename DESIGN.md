# DESIGN.md

Single source of truth untuk semua UI di project ini. Baca seluruh file sebelum menulis atau mengubah kode UI apa pun.

## 0. Aturan wajib untuk AI

1. Hanya pakai token, komponen, dan aturan yang ada di file ini. Jangan menambah warna, font, ukuran, shadow, radius, atau library baru.
2. Kalau sesuatu tidak diatur di sini, pilih yang paling dekat dengan token yang ada. Jangan mengarang gaya baru.
3. Jangan menambah teks, label, badge, icon, atau section yang tidak diminta secara eksplisit.
4. Jangan ubah logic, route, atau struktur data saat diminta mengubah tampilan.
5. Kalau ada konflik antara permintaan dan file ini, ikuti file ini lalu sebutkan konfliknya dalam satu kalimat.

## 1. Prinsip

- **Clean dan to the point.** Satu layar, satu tujuan, satu aksi utama.
- **Kata seminimal mungkin.** Kalau elemen masih jelas tanpa teks, hapus teksnya.
- **Tanpa dekorasi.** Tidak ada elemen yang tugasnya cuma menghias.
- **Clear UI + semi glass.** Latar berwarna, konten di panel kaca tipis yang terang dan mudah dibaca.

## 2. Warna (Horizonte Claro)

Hanya empat warna inti. Semua turunan dibuat dari opacity warna ini.

| Token | Hex | Fungsi |
|---|---|---|
| `--bg` | `#6A7FC0` | Latar halaman |
| `--navy` | `#011E60` | Teks, tombol utama, border tegas |
| `--paper` | `#F2F1EF` | Permukaan panel, input, teks di atas navy |
| `--accent` | `#F7B700` | Satu aksen: fokus, status aktif, highlight utama |

Turunan yang diperbolehkan:

| Token | Nilai | Fungsi |
|---|---|---|
| `--text` | `#011E60` | Teks utama |
| `--text-muted` | `rgba(1, 30, 96, 0.65)` | Teks sekunder |
| `--line` | `rgba(1, 30, 96, 0.12)` | Border dan pemisah |
| `--glass` | `rgba(242, 241, 239, 0.65)` | Isi panel kaca |
| `--glass-line` | `rgba(255, 255, 255, 0.5)` | Border panel kaca |

Warna status, **hanya** untuk validasi dan feedback (bukan dekorasi):

| Token | Hex |
|---|---|
| `--danger` | `#B3261E` |
| `--success` | `#1E7A4C` |

Aturan pemakaian:

- Aksen kuning maksimal satu titik fokus per layar. Jangan dipakai untuk latar besar.
- Teks body tidak boleh langsung di atas `--bg` (kontras kurang). Taruh di panel kaca atau `--paper`. Judul besar navy di atas `--bg` boleh.
- Tidak ada gradient, tidak ada warna di luar tabel ini.

```css
:root {
  --bg: #6A7FC0;
  --navy: #011E60;
  --paper: #F2F1EF;
  --accent: #F7B700;

  --text: var(--navy);
  --text-muted: rgba(1, 30, 96, 0.65);
  --line: rgba(1, 30, 96, 0.12);
  --glass: rgba(242, 241, 239, 0.65);
  --glass-line: rgba(255, 255, 255, 0.5);

  --danger: #B3261E;
  --success: #1E7A4C;

  --radius: 16px;
  --radius-sm: 10px;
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
    borderRadius: { DEFAULT: 'var(--radius)', sm: 'var(--radius-sm)' },
    fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
  },
}
```

## 3. Semi glass

Satu-satunya efek visual di project ini. Dipakai untuk panel utama, bukan untuk semua elemen.

```css
.glass {
  background: var(--glass);
  border: 1px solid var(--glass-line);
  border-radius: var(--radius);
  box-shadow: 0 8px 32px rgba(1, 30, 96, 0.12);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  backdrop-filter: blur(20px) saturate(140%);
}

@supports not (backdrop-filter: blur(1px)) {
  .glass { background: rgba(242, 241, 239, 0.94); }
}
```

- Glass hanya satu level. Jangan menumpuk glass di dalam glass; elemen di dalam panel pakai `--paper` solid atau `--line`.
- Maksimal satu shadow, yaitu shadow di atas.

## 4. Tipografi

Font: **Plus Jakarta Sans** (400, 500, 600, 700). Fallback `system-ui, sans-serif`.

| Peran | Ukuran / Berat |
|---|---|
| Judul halaman | 28px / 700 |
| Judul section | 20px / 600 |
| Body | 15px / 400 |
| Kecil (hint, error) | 13px / 400 |

- Sentence case. **Dilarang ALL CAPS**, letter-spacing lebar, dan italic.
- Maksimal dua ukuran berbeda dalam satu panel.
- Panjang baris maksimal 70 karakter.

## 5. Layout dan spacing

- Skala spacing: 4, 8, 12, 16, 24, 32, 48. Tidak ada nilai lain.
- Radius: panel 16px, input dan tombol 10px. Tidak ada pill kecuali avatar.
- Konten dipusatkan, lebar maksimal panel form 400px, halaman data 1100px.
- Satu kolom di mobile. Tidak ada elemen yang bergantung pada hover.
- Padding panel 24px (mobile) dan 32px (desktop).

## 6. Komponen

**Tombol utama**: latar `--navy`, teks `--paper`, tinggi 44px, lebar penuh di dalam form. Hover: opacity 0.9. Hanya satu tombol utama per layar.

**Tombol sekunder**: latar transparan, border `--line`, teks `--navy`.

**Input**: latar `--paper`, border `--line`, tinggi 44px, radius 10px. Fokus: ring 2px `--accent`. Placeholder dari `--text-muted`. Label hanya kalau placeholder tidak cukup jelas; kalau ada, sentence case 13px, bukan caps.

**Panel**: class `.glass`. Tanpa header berwarna dan tanpa strip dekoratif.

**Tabel**: baris dipisah `--line`, tanpa zebra, tanpa border vertikal. Header 13px/600, bukan caps.

**Badge status**: hanya untuk status data nyata (mis. Draft, Selesai). Teks saja, tanpa icon. Warna: `--accent` untuk aktif, `--success` untuk selesai, `--danger` untuk gagal.

**Modal**: panel `.glass` di tengah, overlay `rgba(1, 30, 96, 0.4)`. Satu aksi utama, satu tombol batal.

**Pesan error**: satu kalimat di bawah field, 13px, `--danger`. Sebut apa yang salah dan cara memperbaikinya.

**Empty state**: satu kalimat dan satu tombol aksi. Tanpa ilustrasi.

## 7. Icon

Default: **tanpa icon**.

Boleh hanya jika tombol tidak punya ruang untuk teks (tutup, kembali, hapus di tabel), satu set (Lucide), stroke 1.75, 20px, warna mengikuti teks.

Dilarang: icon di label, di placeholder, di badge, di kartu, di judul, di samping tombol utama, dan icon dekoratif.

## 8. Copy (teks di UI)

- Judul pendek (1 sampai 3 kata). Tombol berupa kata kerja: "Masuk", "Simpan", "Cetak".
- Tidak ada subjudul penjelas, slogan, atau paragraf pengantar di layar fungsional.
- Tidak ada label kategori, nomor tahap, atau tag seperti "Lapisan 1", "Gerbang Kelas", "Mode X".
- Tidak mencantumkan kelas, mata kuliah, dosen, atau disclaimer di halaman kecuali diminta eksplisit.
- Tidak ada daftar langkah (1, 2, 3) yang menjelaskan cara pakai.
- Nama aksi konsisten di seluruh alur: tombol "Simpan" menghasilkan toast "Tersimpan".

## 9. Motion

- Hanya sebagai respons aksi: fokus, buka modal, submit. Durasi 150ms, ease-out.
- Tidak ada animasi masuk otomatis saat halaman dimuat, tidak ada hover effect pada kartu.
- Hormati `prefers-reduced-motion`.

## 10. Aksesibilitas

- Fokus keyboard selalu terlihat (ring `--accent` 2px).
- Target sentuh minimal 44px.
- Teks di atas `--navy` memakai `--paper`.
- Jangan mengandalkan warna saja untuk status; selalu ada teks.

## 11. Contoh: halaman login

Sebelum (salah): badge "LAPISAN 1 • GERBANG KELAS", dua baris judul berwarna, paragraf deskripsi, tiga langkah bernomor, footer kelas dan dosen, label caps "NOMOR INDUK MAHASISWA", icon kunci, daftar akun dengan icon di tiap kartu, disclaimer privasi.

Sesudah (benar):

```
[ latar --bg, panel .glass di tengah, lebar 400px ]

  Coretax Simulator            <- judul 28px
  [ NIM                    ]   <- input, placeholder "NIM"
  [        Masuk           ]   <- tombol navy
```

Akun uji coba hanya muncul saat `import.meta.env.DEV`, berupa teks nama biasa di bawah panel tanpa heading, tanpa icon, tanpa kartu. Tidak muncul di production.

## 12. Checklist sebelum selesai

- [ ] Hanya warna dari bagian 2
- [ ] Tidak ada ALL CAPS, label dekoratif, atau icon dekoratif
- [ ] Tidak ada teks yang bisa dihapus tanpa mengurangi fungsi
- [ ] Satu tombol utama dan satu titik aksen per layar
- [ ] Glass tidak bertumpuk
- [ ] Responsif sampai 360px dan fokus keyboard terlihat
