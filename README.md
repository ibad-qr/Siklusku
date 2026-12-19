# 🌸 Siklusku v1.6.0 — Pencatatan Haid, Prediksi Siklus & Hari Penting

Mobile-first, rapi di semua perangkat, **privat 100%** (data hanya di browser),
offline-first, siap dipasang di Android & iOS. **Siap deploy ke Vercel.**

Dikembangkan oleh **IBDIGITAL ID** — https://www.ibdigital.web.id

## Perubahan v1.6.0
**1. Kalender Hijriah dihapus total.** Kalender sekarang murni Masehi — tidak ada lagi
angka Hijriah di sel tanggal, sub-judul rentang bulan Hijriah, chip 🌙, sakelar di Pengaturan,
mau

## Struktur file — semua di ROOT (tanpa folder)
├── index.html # markup
├── style.css # seluruh gaya (mobile-first: base → 480 → 640 → 1024)
├── app.js # seluruh logika + data awal
├── manifest.webmanifest # PWA manifest + 4 shortcut
├── sw.js # service worker (offline & update)
├── icon.svg # SATU ikon: favicon + logo header/sidebar + ikon instal
├── icon-maskable.svg # varian maskable dari ikon yang sama
├── og-image.svg # kartu share 1200×630 untuk promosi
├── robots.txt # SEO
├── vercel.json # header keamanan + cache + MIME
└── README.md


## ✨ Baru: Hari Penting dengan kategori (CRUD penuh)
Titik berwarna di kalender kini berasal dari data yang **bisa kamu kelola sendiri**.

**6 kategori** (warna berbeda, tetap terbaca lewat emoji + label):
| Kategori | Emoji | Warna |
|---|---|---|
| Ulang Tahun | 🎂 | magenta |
| Hari Spesial | 💞 | rose |
| Libur Nasional | 🇮🇩 | red |
| Keagamaan | 🕌 | teal |
| Jadwal Medis | 🩺 | blue |
| Pribadi | ⭐ | violet |

**Cara pakai**
- **Tambah:** Kalender → kartu *Hari Penting* → **Tambah**, atau tombol **＋** → *Tambah Hari Penting*,
  atau panel *Hari Terpilih* → **Tambah Hari Penting di Sini** (tanggal otomatis terisi).
- **Kelola Semua:** Kalender → *Kelola Semua Hari Penting* (juga ada di sidebar & Pengaturan → Data).
  Di dalamnya: **cari** (judul/kategori/tanggal), **filter kategori**, **urutkan** (Terdekat / A–Z / Per kategori),
  **edit** (ketuk baris), **hapus** (ikon tempat sampah) — semuanya live, dengan **Urungkan** setelah hapus.
- **Ulang setiap tahun:** centang saat menambah/edit → acara muncul otomatis tiap tahun (ulang tahun, hari jadi).
- **Validasi:** judul wajib ≤60 karakter; tanggal wajib valid (1900–2100, boleh lampau atau mendatang);
  kategori wajib; catatan ≤140 karakter dengan penghitung; tolak duplikat judul+tanggal dengan pesan jelas.
- **Ekspor .ics** kini menyertakan hari penting (dengan `RRULE:FREQ=YEARLY` untuk acara tahunan).
- **Ekspor/impor .json** menyertakan hari penting; impor membersihkan kategori tak dikenal & duplikat.

## 🔑 PIN default: 1234
Kunci PIN aktif sejak pertama dibuka memakai **1234**. Info jelas di layar kunci (selama masih default),
banner Beranda, badge + penjelasan di Pengaturan → Privasi & Keamanan, layar sambutan, dan panduan ⓘ.
- **Ganti PIN** → PIN pribadi (hash SHA-256 + salt). `1234` tidak berlaku lagi dan **layar kunci tidak
  menampilkan kotak info PIN apa pun**.
- **Pakai PIN default 1234** → kembali ke default (perlu PIN saat ini).
- **Lupa PIN pribadi** → reset data (permanen, kembali ke data awal).
- PIN pribadi tidak ikut diekspor/diimpor.

## 🗓️ Kalender anti-tumpang-tindih
Sel tanggal memakai tinggi tetap per breakpoint (46 → 50 → 58 → 62 px) dengan 7 kolom cair.
Isi sel = 3 baris terpisah: angka Masehi → angka Hijriah → baris penanda (✦ ovulasi, titik catatan,
maks. 2 titik hari penting berwarna kategori). Tidak ada elemen absolut yang menimpa angka,
`overflow:hidden` per sel, dan font `clamp()` — aman dari 320 px sampai desktop lebar.

## Data awal (nyata)
| Periode | Durasi | Jarak siklus |
|---|---|---|
| 31 Jul – 6 Agu 2026 | 7 hari | – |
| 24 – 31 Agu 2026 | 8 hari | 24 hari |
| 17 – 24 Sep 2026 | 8 hari | 24 hari |
| 11 – 18 Okt 2026 | 8 hari | 24 hari |
| 5 – 12 Nov 2026 | 8 hari | 25 hari |
| 2 – 10 Des 2026 | 9 hari | 27 hari |

Rata-rata siklus **25 hari**, haid **8 hari**, variasi 3 hari → **Teratur**. Plus 34 catatan harian
dan 4 hari penting (17 Agu, 25 Agu, 9 & 10 Okt).

## Fitur lain
Cincin fase, prediksi haid/masa subur/ovulasi, kalender multi-layer + geser bulan + Hijriah,
analitik (grafik siklus & durasi dengan pita normal, gejala tersering, peta mood, riwayat:
cari/filter/urut, pilih massal, tampilan tersimpan, drawer detail), tips self-care rotasi harian
otomatis + hitung mundur, panduan 3 langkah & tombol ⓘ, undo untuk semua tindakan hapus,
ekspor/impor JSON & .ics, mode privat, tema/ukuran teks/kurangi animasi, pengingat lokal,
urutan gejala drag, PIN + auto-lock 30 detik.

## Deploy ke Vercel
1. Taruh **semua file di root repo** (statis, tanpa build).
2. `vercel` — atau impor repo di vercel.com → Framework: **Other**, Build Command: kosong,
   Output Directory: kosong.
3. HTTPS otomatis → PWA bisa diinstal, service worker aktif.

**Keamanan yang sudah dipasang di `vercel.json`:** CSP ketat (self + Google Fonts),
`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`,
`Permissions-Policy` (kamera/mikro/geo mati), MIME benar untuk CSS/JS/manifest/SVG,
dan `sw.js` tanpa cache agar update langsung sampai.

## Lokal
`npx serve .` → buka http://localhost:3000 (service worker & hash PIN butuh http/https).

## Instal di HP
- Android/Chrome: tombol **Pasang** di aplikasi / menu ⋮ → Instal aplikasi.
- iOS/Safari: Bagikan → **Tambah ke Layar Utama**.
