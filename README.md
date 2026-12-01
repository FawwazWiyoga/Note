# JadwalKu

**Sistem Penjadwalan Harian & Buku Catatan Pribadi (Web & PWA)**

> *Satu ruang tenang untuk merencanakan hari dan menyimpan pikiran, tanpa berpindah-pindah aplikasi.*

---

## Fitur Utama

- **Hari Ini**: Ringkasan harian (jumlah acara, tugas tersisa, acara berikutnya), timeline jadwal, daftar tugas prioritas & subtugas, serta tombol cepat **Catatan Harian**.
- **Kalender**: Tampilan **Hari** (timeline per jam + *drag-and-drop* pindah jam), **Minggu**, **Bulan**, dan **Agenda**, lengkap dengan deteksi bentrok jadwal dan pengulangan acara (harian/mingguan/bulanan/tahunan).
- **Quick Add Bahasa Alami**: Ketik kalimat seperti `"Rapat tim besok 10.00-11.30 #Kerja di Ruang Meeting"` atau `"Tugas: Kirim laporan lusa !tinggi"` untuk mengisi jadwal otomatis.
- **Buku Catatan Terhubung**: Folder, label, pin, arsip, tempat sampah, editor Markdown dengan pratinjau checklist interaktif (**+ Jadikan Tugas**), simpan otomatis, riwayat versi, ekspor `.md` & cetak/PDF, serta tautan langsung ke acara/tugas.
- **Cari Global**: Pencarian acara, tugas, dan catatan dalam satu kotak dengan sorotan kata kunci.
- **Profil & Offline-First**: Tema Terang/Gelap/Otomatis, zona waktu **WIB / WITA / WIT**, format jam 12/24, jam tenang (*quiet hours*), ekspor data JSON, serta penyimpanan lokal + Service Worker agar tetap berfungsi saat offline.

---

## Download & Install sebagai Aplikasi di Mobile

**JadwalKu** sudah dilengkapi konfigurasi **PWA (Progressive Web App)** (`public/manifest.json` dan `public/sw.js`), sehingga dapat langsung diunduh dan dipasang di ponsel seperti aplikasi native tanpa melalui Play Store / App Store.

> **Catatan Penting:** Browser mobile mewajibkan koneksi **HTTPS** (misalnya setelah di-deploy ke Vercel/Netlify/hosting HTTPS) agar fitur *Install App* dan *Service Worker* aktif penuh.

### 1. Android (Google Chrome / Edge)

1. Buka URL aplikasi **JadwalKu** di **Chrome** pada HP Android Anda.
2. Ketuk banner **"Install JadwalKu"** / **"Tambahkan ke Layar Utama"** jika muncul, **atau**:
   - Ketuk ikon menu **⋮** (titik tiga di kanan atas).
   - Pilih **Install app** (*Instal aplikasi*) atau **Add to Home screen** (*Tambahkan ke Layar Utama*).
3. Konfirmasi dengan mengetuk **Install**.
4. Ikon **JadwalKu** akan muncul di *home screen* / *app drawer* Anda dan berjalan dalam mode layar penuh (*standalone*) serta mendukung mode offline.

### 2. iOS / iPhone & iPad (Safari)

1. Buka URL aplikasi **JadwalKu** menggunakan **Safari**.
2. Ketuk tombol **Share** (ikon kotak dengan panah ke atas di bagian bawah/atas layar).
3. Gulir ke bawah lalu pilih **Add to Home Screen** (*Tambah ke Layar Utama*).
4. Ketuk **Add** (*Tambah*) di pojok kanan atas.
5. Buka **JadwalKu** langsung dari layar utama seperti aplikasi biasa.

### 3. Mengemas Menjadi File APK Android (Opsional)

Jika Anda membutuhkan file instalasi `.apk` / `.aab` untuk dibagikan langsung atau diunggah ke Google Play Store:

1. Deploy aplikasi ini ke hosting HTTPS (misalnya Vercel).
2. Buka [PWABuilder](https://www.pwabuilder.com/), masukkan URL aplikasi Anda, lalu unduh paket **Android (TWA / APK)** yang dihasilkan otomatis dari `public/manifest.json`.
   - Alternatif lain: bungkus proyek Next.js ini menggunakan [Capacitor](https://capacitorjs.com/) untuk menghasilkan proyek Android/iOS native.

---

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+ dan npm

### Langkah Instalasi

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev
```

Buka `http://localhost:3000` di browser.

Untuk mengakses dari HP dalam jaringan Wi-Fi yang sama saat pengembangan:

```bash
npm run dev -- -H 0.0.0.0
```

Lalu buka `http://<IP-LOKAL-KOMPUTER>:3000` di browser HP Anda.

---

## Build & Pengujian

```bash
# Pemeriksaan tipe TypeScript
npx tsc --noEmit

# Menjalankan unit test (Vitest)
npm test

# Build produksi
npm run build

# Menjalankan hasil build produksi
npm run start
```
