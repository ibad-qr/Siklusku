# 🌸 Siklusku v1.6.1 — Pencatatan Haid, Prediksi Siklus & Hari Penting

Mobile-first, rapi di semua perangkat, **privat 100%** (data hanya di browser),
offline-first, siap dipasang di Android & iOS. **Siap deploy ke Vercel.**

Dikembangkan oleh **IBDIGITAL ID** — https://www.ibdigital.web.id

## Struktur file — semua di ROOT (tanpa folder)
├── index.html # markup
├── style.css # seluruh gaya (mobile-first: base → 480 → 640 → 1024)
├── app.js # seluruh logika + data awal
├── logo.webp # logo pengembang (kamu yang unggah)
├── qris.webp # gambar QRIS dukungan (kamu yang unggah)
├── icon.svg # SATU ikon: favicon + logo header/sidebar + ikon instal
├── icon-maskable.svg # varian maskable dari ikon yang sama
├── og-image.svg # kartu share 1200×630 untuk promosi
├── manifest.webmanifest # PWA manifest + 4 shortcut
├── sw.js # service worker (offline & update)
├── robots.txt # SEO
├── vercel.json # header keamanan + cache + MIME
└── README.md

### Dua aset yang perlu kamu unggah
| File | Letak | Dipakai di |
|---|---|---|
| `logo.webp` | root, sejajar `index.html` | Kartu **Aplikasi & Tentang** + panduan ⓘ (`DEV.logo` di `app.js`). Kotak 52×52, `object-fit: contain`. Kalau file belum ada, otomatis kembali ke monogram **IB**. |
| `qris.webp` | root, sejajar `index.html` | Sheet **Support / Donasi QRIS** (`QRIS_SOURCES` di `app.js`). Dicoba berurutan: `qris.webp` → `qris.wepb` → `qris.png` → `qris.jpg`. Bisa **Diunduh** & **Dibagikan**. Kalau belum ada, muncul pesan sopan + kontak pengembang (tombol unduh/bagikan nonaktif). |

Keduanya tidak diprecache service worker (agar instalasi tidak gagal bila file belum ada),
tetapi otomatis masuk cache runtime saat pertama ditampilkan → tetap tampil offline.

## Fitur
- **Beranda:** cincin fase siklus, prediksi haid / masa subur / ovulasi (pakai jendela siklus
  berikutnya bila jendela siklus ini sudah lewat), strip 7 hari, catatan hari ini, tips self-care.
- **Tips self-care:** rotasi **harian otomatis** (31 tips berurutan, indeks = hari-dalam-tahun % 31).
  Satu tips per hari, stabil sepanjang hari, hitung mundur `tips baru dalam Xj Ym`. Tanpa tombol acak.
- **Kalender (Masehi):** layer haid aktual, prediksi, masa subur, ovulasi ✦, catatan, hari penting —
  semua bisa di-toggle; geser antar bulan; tinggi sel tetap per breakpoint + 3 baris isi
  (angka → penanda) sehingga **tidak ada tumpang tindih** dari 320 px sampai desktop.
- **Hari Penting (CRUD penuh):** 6 kategori — 🎂 Ulang Tahun, 💞 Hari Spesial, 🇮🇩 Libur Nasional,
  🕌 Keagamaan, 🩺 Jadwal Medis, ⭐ Pribadi. Tambah / edit / hapus, cari, filter kategori,
  urutkan (terdekat / A–Z / per kategori), opsi **ulang setiap tahun**, undo setelah hapus.
- **Analitik:** grafik panjang siklus & durasi haid dengan pita normal + pola arsir untuk nilai
  di luar rentang, gejala tersering, peta mood, riwayat dengan cari/filter/urut, pilih massal,
  tampilan tersimpan, dan drawer detail.
- **PIN default `1234`** aktif sejak awal. Info jelas di layar kunci (selama masih default),
  banner Beranda, badge + penjelasan di Pengaturan, layar sambutan, dan panduan ⓘ.
  Setelah ganti PIN pribadi (hash SHA-256 + salt), `1234` tidak berlaku dan **layar kunci tidak
  menampilkan kotak info PIN apa pun**. Auto-lock setelah 30 detik di latar belakang.
- **Support QRIS:** tampilkan gambar, **Unduh**, **Bagikan** (Web Share API dengan file;
  fallback share teks/tautan; fallback terakhir salin ke clipboard).
- **Pengaduan & Saran:** form jenis laporan (Kendala / Saran / Pertanyaan), judul, detail
  (min 10, maks 1000 karakter + penghitung), email balasan opsional (divalidasi), toggle info teknis
  (**tanpa** data haid/catatan/nama), kirim via `mailto:admin@ibdigital.web.id`, plus salin isi laporan.
- **Privasi & data:** mode privat (sensor angka), tema terang/gelap/sistem, ukuran teks, kurangi
  animasi, haptic, urutan gejala drag, pengingat lokal, ekspor/impor `.json`, ekspor `.ics`
  (prediksi + hari penting tahunan `RRULE`), undo untuk semua tindakan hapus.

## Data awal (nyata)
| Periode | Durasi | Jarak siklus |
|---|---|---|
| 31 Jul – 6 Agu 2026 | 7 hari | – |
| 24 – 31 Agu 2026 | 8 hari | 24 hari |
| 17 – 24 Sep 2026 | 8 hari | 24 hari |
| 11 – 18 Okt 2026 | 8 hari | 24 hari |
| 5 – 12 Nov 2026 | 8 hari | 25 hari |
| 2 – 10 Des 2026 | 9 hari | 27 hari |

Rata-rata siklus **25 hari**, haid **8 hari**, variasi 3 hari → **Teratur**.
Disertai 34 catatan harian dan 4 hari penting (17 Agu, 25 Agu, 9 & 10 Okt).

## Deploy ke Vercel
1. Taruh **semua file di root repo** (statis, tanpa build) + `logo.webp` & `qris.webp`.
2. `vercel` — atau impor repo di vercel.com → Framework: **Other**, Build Command kosong,
   Output Directory kosong.
3. HTTPS otomatis → PWA bisa diinstal & service worker aktif.

**Keamanan di `vercel.json`:** CSP ketat (self + Google Fonts), `nosniff`, `Referrer-Policy`,
`X-Frame-Options: SAMEORIGIN`, `Permissions-Policy` (kamera/mikro/geo mati), MIME benar untuk
CSS/JS/manifest/SVG/WebP, dan `sw.js` tanpa cache agar update langsung sampai.

## Lokal
`npx serve .` → buka http://localhost:3000 (service worker, clipboard & hash PIN butuh http/https).

## Instal di HP
- Android/Chrome: tombol **Pasang** di aplikasi / menu ⋮ → Instal aplikasi.
- iOS/Safari: Bagikan → **Tambah ke Layar Utama**.
