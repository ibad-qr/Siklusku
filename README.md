# 🌸 Siklusku — Aplikasi Pencatatan Haid (PWA)

Mobile-first, rapi di semua perangkat, privat 100% (data hanya di browser),
offline-first, siap dipasang di Android & iOS.

## 🔑 PIN default: 1234 (v1.4.0)
Kunci PIN **aktif sejak pertama kali aplikasi dibuka**, memakai **PIN default `1234`**.
Informasinya ditampilkan jelas di banyak tempat, jadi tidak perlu menebak:

| Lokasi | Informasi yang tampil |
|---|---|
| **Layar kunci** | Kartu “PIN DEFAULT APLIKASI INI” dengan angka **1 2 3 4** besar + petunjuk ganti PIN |
| **Layar kunci (salah PIN)** | Pesan “PIN salah — coba 1234 (default)” |
| **Beranda** | Banner kuning: “Kunci PIN masih 1234 (default)” + tombol **Ganti PIN** (bisa ditutup) |
| **Pengaturan → Privasi & Keamanan** | Badge status **PIN default 1234 aktif** / **PIN pribadi aktif** / **nonaktif** + penjelasan |
| **Layar sambutan** | Baris “Kunci PIN: 1234 (default)” + peringatan untuk menggantinya |
| **Panduan (tombol ⓘ)** | Bagian khusus “Kunci PIN — baca dulu”: cara masuk, ganti, kembali ke default, lupa PIN |
| **Sheet ganti PIN** | Label “PIN saat ini — default 1234” + peringatan bila PIN baru mudah ditebak |
| **Toast setelah terbuka** | “Terbuka 🔓 PIN masih default 1234 — bisa diganti di Pengaturan” |

Perilaku:
- **Ganti PIN** → PIN pribadi 4 digit (hash SHA-256 + salt). Setelah itu `1234` **tidak berlaku**
  dan layar kunci berhenti menampilkan angka PIN.
- **Pakai PIN default 1234** → kembali ke default (perlu PIN pribadi saat ini).
- **Nonaktifkan kunci** → perlu PIN saat ini; aplikasi terbuka tanpa PIN.
- **Lupa PIN?** → jika masih default, layar menjelaskan bahwa `1234` masih bisa dipakai;
  jika sudah PIN pribadi, satu-satunya jalan adalah **reset data** (permanen, kembali ke data awal).
- Kunci muncul saat aplikasi dibuka dan setelah **>30 detik** di latar belakang.
- PIN pribadi **tidak** ikut diekspor/diimpor; cadangan selalu kembali ke status default.
- Migrasi: pengguna versi lama yang belum punya PIN akan otomatis memakai default `1234`;
  yang sudah punya PIN pribadi tetap memakai PIN pribadinya.

> Kunci PIN adalah pelindung privasi ringan di perangkat — **bukan enkripsi**. Selama masih
> memakai `1234`, siapa pun yang membuka aplikasi bisa masuk. Aplikasi menyarankan ganti PIN.

## Struktur file
├── index.html # markup saja
├── css/styles.css # gaya mobile-first (base → 480 → 640 → 1024)
├── js/app.js # seluruh logika + data awal + PIN
├── manifest.webmanifest # PWA manifest
├── sw.js # service worker (offline & update)
├── icon.svg # SATU ikon: favicon + logo header/sidebar + ikon instal
├── icon-maskable.svg # varian maskable dari ikon yang sama
├── vercel.json # header deploy Vercel
└── README.md

## Tips Self-Care
Rotasi **harian otomatis**: indeks = hari-dalam-tahun % 31. Satu tips per hari, berganti sendiri
saat hari berganti, tetap sama sepanjang hari itu, dan semua 31 tips terpakai dalam sebulan.
Kartu menampilkan `Tips n/31`, label “Berganti otomatis setiap hari”, dan hitung mundur
`tips baru dalam Xj Ym`. Tidak ada tombol acak.

## Data awal (nyata, dari kalender pengguna)
| Periode | Durasi | Jarak siklus |
|---|---|---|
| 31 Jul – 6 Agu 2026 | 7 hari | – |
| 24 – 31 Agu 2026 | 8 hari | 24 hari |
| 17 – 24 Sep 2026 | 8 hari | 24 hari |
| 11 – 18 Okt 2026 | 8 hari | 24 hari |
| 5 – 12 Nov 2026 | 8 hari | 25 hari |
| 2 – 10 Des 2026 | 9 hari | 27 hari |

Rata-rata siklus **25 hari**, rata-rata haid **8 hari**, variasi 3 hari → **Teratur**.
Disertai 34 catatan harian (aliran, mood, gejala).

**Hari penting** (titik hijau): 17 Agu — Proklamasi Kemerdekaan RI (tahunan) •
25 Agu — Maulid Nabi Muhammad SAW • 9 Okt — Ulang Tahun (tahunan) • 10 Okt — Happy Birthday (tahunan).

**Tanggal Hijriah** tampil di kalender (angka kecil + rentang bulan di judul), bisa dimatikan
lewat chip 🌙 atau Pengaturan. Dihitung dengan Intl (islamic-umalqura); bila browser tidak
mendukung, fitur sembunyi otomatis.

## Fitur lain
Cincin fase, prediksi haid / masa subur / ovulasi, kalender multi-layer + geser bulan, analitik
(grafik siklus & durasi, gejala tersering, peta mood, riwayat: cari/filter/urut, pilih massal,
tampilan tersimpan, drawer detail), panduan 3 langkah & tombol ⓘ, undo, ekspor/impor JSON & .ics,
mode privat, tema/ukuran teks, pengingat lokal, urutan gejala drag.

## Deploy ke Vercel
1. Taruh semua file sesuai struktur di atas di root repo (statis, tanpa build).
2. `vercel` atau impor repo di vercel.com → Framework: **Other**.
3. HTTPS otomatis → PWA langsung bisa diinstal.

> Sudah pernah instal versi lama? Service worker v1.4.0 menawarkan **“Muat ulang”** lewat
> notifikasi dalam aplikasi agar aset terbaru langsung dipakai.

## Lokal
`npx serve .` → buka http://localhost:3000 (service worker & PIN hash butuh http/https).

## Instal di HP
- Android/Chrome: tombol **Pasang** di aplikasi / menu ⋮ → Instal aplikasi.
- iOS/Safari: Bagikan → **Tambah ke Layar Utama**.