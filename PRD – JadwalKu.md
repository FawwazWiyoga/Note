# PRD – JadwalKu

**Sistem Penjadwalan Harian & Buku Catatan Pribadi**

Versi 1.0 · 30 November 2026 · Status: Draft untuk review · Pemilik: Product Owner

> *JadwalKu* adalah nama kerja (working title) dan dapat diganti kapan saja.

---

## 1. Ringkasan Eksekutif

JadwalKu adalah aplikasi produktivitas pribadi yang menyatukan **penjadwalan harian** dan **buku catatan** dalam satu tempat. Pengguna dapat merencanakan hari, mengelola tugas dan kegiatan, lalu menulis catatan yang terhubung langsung dengan jadwal tersebut (misalnya notulen rapat yang menempel pada acara rapat).

**Visi:** Satu ruang tenang untuk merencanakan hari dan menyimpan pikiran, tanpa berpindah-pindah aplikasi.

**Proposisi nilai:**

- **Satu tempat** – jadwal dan catatan tidak lagi terpisah.
- **Cepat** – menambah jadwal atau catatan dalam kurang dari 5 detik.
- **Terhubung** – setiap acara bisa memiliki catatan, setiap catatan bisa memiliki tindak lanjut (tugas).
- **Tenang & fokus** – tampilan bersih, tanpa fitur yang membingungkan.

---

## 2. Latar Belakang & Masalah

| Masalah saat ini | Dampak |
| --- | --- |
| Jadwal ada di kalender, tugas di aplikasi lain, catatan di aplikasi ketiga | Informasi tercecer, sering lupa |
| Catatan rapat tidak terhubung dengan acaranya | Sulit menemukan kembali konteks |
| Pengingat terlalu sedikit atau terlalu berisik | Tugas terlewat atau pengguna mengabaikan notifikasi |
| Perencanaan harian memakan waktu | Pengguna berhenti menggunakan sistem |

---

## 3. Tujuan & Metrik Keberhasilan

### 3.1 Tujuan Produk

1. Membantu pengguna merencanakan hari dengan cepat dan jelas.
2. Menyediakan buku catatan yang nyaman untuk menulis dan mudah dicari.
3. Menghubungkan jadwal dan catatan secara alami.
4. Dapat diakses dari berbagai perangkat dan tetap berfungsi tanpa internet.

### 3.2 Metrik Keberhasilan (KPI)

| Metrik | Target (3 bulan setelah rilis) |
| --- | --- |
| Pengguna aktif harian (DAU) / bulanan (MAU) | ≥ 40% |
| Retensi hari ke-30 | ≥ 35% |
| Waktu rata-rata membuat jadwal | ≤ 10 detik |
| Tugas selesai dari tugas terjadwal | ≥ 65% |
| Rata-rata catatan dibuat per pengguna per minggu | ≥ 5 |
| Skor kepuasan (CSAT) | ≥ 4,3 / 5 |
| Crash-free sessions | ≥ 99,5% |

### 3.3 Non-Tujuan

- Bukan alat manajemen proyek tim berskala besar (seperti Jira).
- Bukan pengganti penuh aplikasi dokumen kolaboratif.

---

## 4. Persona Pengguna

**Rani, 21 – Mahasiswa** Mengatur jadwal kuliah, tugas, dan organisasi. Butuh catatan kuliah yang terhubung dengan mata kuliah. *Kebutuhan utama:* pengingat tenggat, catatan terstruktur.

**Budi, 29 – Karyawan / Profesional** Banyak rapat dan tindak lanjut. *Kebutuhan utama:* notulen terhubung ke acara, daftar to-do harian, tampilan kalender mingguan.

**Sari, 35 – Freelancer / Wirausaha** Mengatur banyak klien dan tenggat. *Kebutuhan utama:* kategori/label per klien, prioritas, catatan ide cepat.

---

## 5. Ruang Lingkup

### 5.1 Masuk Lingkup (MVP)

- Pendaftaran, login, dan profil dasar
- Penjadwalan harian: acara, tugas, pengulangan, pengingat
- Tampilan Hari, Minggu, Bulan, dan Agenda
- Buku catatan: buat, edit, folder, label, pencarian
- Tautan antara catatan dan jadwal
- Mode gelap dan terang
- Sinkronisasi antar perangkat dan dukungan offline dasar

### 5.2 Fase Berikutnya

- Integrasi Google Calendar / Outlook
- Lampiran file dan gambar pada catatan
- Templat catatan dan jadwal
- Berbagi catatan lewat tautan
- Statistik produktivitas dan laporan mingguan
- Asisten AI untuk merangkum catatan dan menyarankan jadwal

### 5.3 Di Luar Lingkup

- Kolaborasi tim real-time
- Penagihan, absensi, atau fitur HR

---

## 6. User Stories Utama

| ID | Sebagai… | Saya ingin… | Agar… | Prioritas |
| --- | --- | --- | --- | --- |
| US-01 | Pengguna | membuat jadwal harian dengan cepat | hari saya terencana | Must |
| US-02 | Pengguna | menandai tugas selesai | saya melihat progres | Must |
| US-03 | Pengguna | mendapat pengingat sebelum acara | tidak terlewat | Must |
| US-04 | Pengguna | membuat jadwal berulang | tidak perlu input berkali-kali | Must |
| US-05 | Pengguna | menulis catatan dengan format dasar | catatan rapi dan mudah dibaca | Must |
| US-06 | Pengguna | mencari catatan lewat kata kunci | cepat menemukan informasi | Must |
| US-07 | Pengguna | menautkan catatan ke acara | konteks tidak hilang | Should |
| US-08 | Pengguna | mengubah poin catatan menjadi tugas | tindak lanjut tidak terlupa | Should |
| US-09 | Pengguna | mengelompokkan dengan kategori dan label | mudah difilter | Should |
| US-10 | Pengguna | menggunakan aplikasi tanpa internet | tetap produktif di mana saja | Should |
| US-11 | Pengguna | melihat ringkasan hari ini | tahu prioritas saat membuka aplikasi | Should |
| US-12 | Pengguna | mengekspor catatan (PDF/Markdown) | data saya aman dan portabel | Could |

---

## 7. Persyaratan Fungsional

### 7.1 Modul Penjadwalan Harian

| ID | Persyaratan | Prioritas |
| --- | --- | --- |
| FR-S-01 | Pengguna dapat membuat **acara** (judul, tanggal, jam mulai–selesai, lokasi, deskripsi, warna). | Must |
| FR-S-02 | Pengguna dapat membuat **tugas** (judul, tenggat, prioritas Rendah/Sedang/Tinggi, status, subtugas). | Must |
| FR-S-03 | Tersedia tampilan **Hari** (timeline per jam), **Minggu**, **Bulan**, dan **Agenda** (daftar). | Must |
| FR-S-04 | **Quick add**: ketik bahasa alami, misalnya *Rapat tim besok 10.00*, lalu sistem mengisi tanggal dan jam otomatis. | Should |
| FR-S-05 | **Pengulangan**: harian, mingguan, bulanan, tahunan, atau kustom; dapat diedit untuk satu kejadian atau seluruh seri. | Must |
| FR-S-06 | **Pengingat**: beberapa pengingat per item (mis. 10 menit, 1 jam, 1 hari sebelumnya) lewat notifikasi push/email. | Must |
| FR-S-07 | **Kategori** dengan warna (Kerja, Kuliah, Pribadi, dll.) dan filter berdasarkan kategori. | Should |
| FR-S-08 | Drag and drop untuk memindahkan jadwal; ubah durasi dengan tarik tepi blok. | Should |
| FR-S-09 | Deteksi **bentrok jadwal** dengan peringatan visual. | Should |
| FR-S-10 | Tugas yang belum selesai dapat **dijadwalkan ulang** otomatis ke hari berikutnya (opsional). | Could |
| FR-S-11 | **Ringkasan Hari Ini**: jumlah acara, tugas tersisa, dan acara berikutnya. | Should |
| FR-S-12 | Zona waktu mengikuti perangkat; mendukung WIB, WITA, dan WIT. | Must |

### 7.2 Modul Buku Catatan

| ID | Persyaratan | Prioritas |
| --- | --- | --- |
| FR-N-01 | Pengguna dapat membuat, mengedit, menghapus (ke tempat sampah), dan memulihkan catatan. | Must |
| FR-N-02 | Editor teks kaya: judul, tebal, miring, daftar bernomor/berpoin, **checklist**, kutipan, kode, tautan. | Must |
| FR-N-03 | Dukungan **Markdown shortcut** (mis. `#` untuk judul, `-` untuk poin). | Should |
| FR-N-04 | **Folder (buku catatan)** dan **label (tag)** untuk pengorganisasian. | Must |
| FR-N-05 | **Pin** catatan penting dan **arsip** catatan lama. | Should |
| FR-N-06 | **Pencarian penuh teks** pada judul, isi, dan label, dengan sorotan hasil. | Must |
| FR-N-07 | **Simpan otomatis** setiap beberapa detik dan **riwayat versi** (minimal 30 hari). | Should |
| FR-N-08 | **Tautan ke jadwal**: catatan dapat ditempelkan pada acara atau tugas, dan sebaliknya. | Should |
| FR-N-09 | **Konversi checklist menjadi tugas** terjadwal dengan satu klik. | Should |
| FR-N-10 | **Catatan harian (daily note)** dibuat otomatis untuk setiap tanggal. | Could |
| FR-N-11 | Kunci catatan sensitif dengan PIN atau biometrik. | Could |
| FR-N-12 | Ekspor ke PDF dan Markdown. | Could |

### 7.3 Integrasi Jadwal dan Catatan

- Pada detail acara tersedia tombol **Tambah Catatan** yang membuat catatan berisi judul dan waktu acara.
- Pada catatan tertaut tampil kartu kecil acara terkait (tanggal, jam, status).
- Di tampilan Hari, ikon catatan muncul pada acara yang memiliki catatan.
- Pencarian global mencakup acara, tugas, dan catatan dalam satu kotak pencarian.

### 7.4 Akun & Pengaturan

| ID | Persyaratan | Prioritas |
| --- | --- | --- |
| FR-A-01 | Daftar/login dengan email dan kata sandi, serta Google. | Must |
| FR-A-02 | Pemulihan kata sandi lewat email. | Must |
| FR-A-03 | Pengaturan tema (terang/gelap/otomatis), awal pekan (Senin/Minggu), format jam 12/24. | Should |
| FR-A-04 | Pengaturan notifikasi dan jam tenang (quiet hours). | Should |
| FR-A-05 | Ekspor seluruh data dan hapus akun. | Must |

---

## 8. Alur Pengguna Utama

**Alur 1 – Merencanakan hari**

1. Pengguna membuka aplikasi dan langsung melihat **Ringkasan Hari Ini**.
2. Mengetuk tombol **+** lalu memilih Acara atau Tugas, atau mengetik di quick add.
3. Mengisi detail singkat dan menyimpan.
4. Item muncul di timeline dan pengingat otomatis aktif.

**Alur 2 – Mencatat rapat**

1. Pengguna membuka acara Rapat di tampilan Hari.
2. Mengetuk **Tambah Catatan** dan menulis poin pembahasan.
3. Mengubah poin tindak lanjut menjadi tugas dengan tenggat.
4. Tugas muncul di jadwal; catatan tetap tertaut ke acara.

**Alur 3 – Menemukan kembali informasi**

1. Pengguna membuka pencarian global.
2. Mengetik kata kunci; hasil dikelompokkan menjadi Acara, Tugas, dan Catatan.
3. Memilih hasil dan langsung membuka item terkait.

---

## 9. Desain UX & Antarmuka

### 9.1 Prinsip Desain

- **Bersih dan tenang** – ruang kosong yang lega, tipografi jelas.
- **Cepat dijangkau** – aksi utama maksimal 2 ketukan.
- **Konsisten** – pola yang sama di semua modul.
- **Inklusif** – kontras tinggi, ukuran teks dapat diatur, kompatibel dengan pembaca layar.

### 9.2 Navigasi Utama

| Tab | Isi |
| --- | --- |
| **Hari Ini** | Ringkasan, timeline, tugas prioritas |
| **Kalender** | Tampilan Hari / Minggu / Bulan / Agenda |
| **Catatan** | Folder, label, daftar catatan, pencarian |
| **Cari** | Pencarian global |
| **Profil** | Pengaturan, tema, data |

### 9.3 Gaya Visual (usulan)

- Warna utama biru-ungu lembut dengan aksen per kategori.
- Kartu dengan sudut membulat dan bayangan tipis.
- Animasi halus (≤ 200 ms) saat menyelesaikan tugas dan berpindah tampilan.
- Mode gelap penuh.
- Layout responsif: ponsel (satu kolom), tablet dan desktop (dua atau tiga panel).

### 9.4 Kondisi Khusus

- **Empty state** yang ramah dengan ajakan bertindak (mis. *Belum ada jadwal hari ini. Mulai rencanakan?*).
- **Skeleton loading** saat memuat data.
- Pesan galat yang jelas dan dapat ditindaklanjuti.

---

## 10. Persyaratan Non-Fungsional

| Kategori | Persyaratan |
| --- | --- |
| **Performa** | Layar utama termuat ≤ 2 detik pada jaringan 4G; pencarian ≤ 500 ms untuk 10.000 catatan. |
| **Ketersediaan** | Uptime ≥ 99,5% per bulan. |
| **Offline** | Jadwal dan catatan dapat dibaca dan diedit offline, disinkronkan otomatis saat online. |
| **Keamanan** | HTTPS/TLS, kata sandi di-hash (bcrypt/argon2), enkripsi data tersimpan, perlindungan terhadap OWASP Top 10. |
| **Privasi** | Kepatuhan terhadap UU Pelindungan Data Pribadi (UU PDP); persetujuan eksplisit; pengguna dapat mengekspor dan menghapus data. |
| **Aksesibilitas** | Mengacu pada WCAG 2.2 level AA. |
| **Kompatibilitas** | Chrome, Safari, Firefox, Edge versi terbaru; Android 9+; iOS 15+. |
| **Skalabilitas** | Mendukung 100.000 pengguna terdaftar tanpa perubahan arsitektur besar. |
| **Lokalisasi** | Bahasa Indonesia (utama) dan Inggris; format tanggal lokal. |
| **Pencadangan** | Backup harian, retensi 30 hari. |

---

## 11. Arsitektur & Teknologi (Rekomendasi)

### 11.1 Gambaran Arsitektur

Klien (Web/PWA dan Mobile) → API Gateway → Layanan Backend (Auth, Jadwal, Catatan, Notifikasi) → Database dan Pencarian, dengan penyimpanan lokal di klien untuk mode offline.

### 11.2 Usulan Tech Stack

| Lapisan | Pilihan |
| --- | --- |
| **Frontend Web** | React + TypeScript (Next.js), Tailwind CSS, PWA |
| **Mobile** | React Native atau Flutter (tahap lanjutan) |
| **Backend** | Node.js (NestJS) atau Laravel |
| **Database** | PostgreSQL (data utama), Redis (cache dan antrean) |
| **Pencarian** | PostgreSQL full-text search (awal), Meilisearch (lanjutan) |
| **Notifikasi** | Web Push / Firebase Cloud Messaging, email via SMTP/SES |
| **Autentikasi** | JWT + refresh token, OAuth Google |
| **Infrastruktur** | Docker, CI/CD (GitHub Actions), cloud (Vercel + managed DB) |
| **Monitoring** | Sentry, log terpusat |

### 11.3 Model Data Inti

| Entitas | Atribut penting |
| --- | --- |
| **User** | id, nama, email, password\_hash, zona\_waktu, preferensi |
| **Category** | id, user\_id, nama, warna |
| **Event** | id, user\_id, judul, mulai, selesai, lokasi, deskripsi, category\_id, aturan\_ulang |
| **Task** | id, user\_id, judul, tenggat, prioritas, status, parent\_id, category\_id |
| **Reminder** | id, target\_type, target\_id, waktu\_offset, kanal |
| **Notebook** | id, user\_id, nama, ikon |
| **Note** | id, user\_id, notebook\_id, judul, konten, pinned, archived, updated\_at |
| **Tag** | id, user\_id, nama |
| **NoteLink** | id, note\_id, target\_type (event/task), target\_id |
| **NoteVersion** | id, note\_id, konten, created\_at |

Relasi: User 1–N Event/Task/Note; Note N–N Tag; Note N–N Event/Task melalui NoteLink.

### 11.4 Contoh Endpoint API (REST)

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | Pendaftaran dan login |
| GET/POST | `/events` | Daftar dan buat acara (filter rentang tanggal) |
| PATCH/DELETE | `/events/:id` | Ubah dan hapus acara |
| GET/POST | `/tasks` | Daftar dan buat tugas |
| PATCH | `/tasks/:id/status` | Ubah status tugas |
| GET/POST | `/notes` | Daftar dan buat catatan |
| PATCH/DELETE | `/notes/:id` | Ubah dan hapus catatan |
| POST | `/notes/:id/links` | Tautkan catatan ke acara/tugas |
| GET | `/search?q=` | Pencarian global |
| POST | `/sync` | Sinkronisasi perubahan offline |

---

## 12. Kriteria Penerimaan (Contoh)

**FR-S-01 – Membuat acara**

- Diberikan pengguna di tampilan Hari, ketika mengisi judul dan jam lalu menyimpan, maka acara muncul pada slot waktu yang benar dalam ≤ 1 detik.
- Jika jam selesai lebih awal dari jam mulai, maka sistem menampilkan pesan galat dan tidak menyimpan.

**FR-S-06 – Pengingat**

- Diberikan acara dengan pengingat 10 menit, maka notifikasi diterima pada waktu yang tepat (toleransi ±30 detik).

**FR-N-06 – Pencarian**

- Diberikan 1.000 catatan, ketika pengguna mencari sebuah kata, maka hasil relevan tampil dalam ≤ 500 ms dengan kata kunci tersorot.

**FR-N-08 – Tautan catatan ke acara**

- Ketika catatan ditautkan ke acara, maka ikon catatan tampil pada acara tersebut dan kartu acara tampil di catatan.

---

## 13. Strategi Pengujian

- **Unit test** untuk logika pengulangan, zona waktu, dan deteksi bentrok.
- **Integration test** untuk API dan sinkronisasi offline.
- **End-to-end test** untuk alur utama (buat jadwal, buat catatan, cari).
- **Uji kegunaan** dengan 5–8 pengguna per persona sebelum rilis beta.
- **Uji aksesibilitas** dan uji performa pada perangkat kelas menengah.

---

## 14. Roadmap & Milestone

| Fase | Durasi (perkiraan) | Hasil |
| --- | --- | --- |
| **0. Discovery & Desain** | 2 minggu | Riset singkat, wireframe, prototipe, design system |
| **1. MVP Jadwal** | 4 minggu | Auth, acara, tugas, pengulangan, pengingat, tampilan Hari/Minggu/Bulan |
| **2. MVP Catatan** | 3 minggu | Editor, folder, label, pencarian, simpan otomatis |
| **3. Integrasi & Offline** | 3 minggu | Tautan catatan–jadwal, sinkronisasi offline, pencarian global |
| **4. Beta Tertutup** | 2 minggu | Uji pengguna, perbaikan bug, optimasi performa |
| **5. Rilis v1.0** | 1 minggu | Peluncuran publik dan monitoring |
| **6. Pasca-rilis** | Berkelanjutan | Integrasi kalender, templat, statistik, asisten AI |

Total perkiraan MVP hingga rilis: **± 15 minggu** untuk tim kecil (1–2 pengembang, 1 desainer paruh waktu).

---

## 15. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Cakupan fitur membengkak | Jadwal molor | Disiplin MVP; fitur Could ditunda |
| Notifikasi tidak andal di beberapa perangkat | Pengingat terlewat | Kombinasi push dan email; uji pada banyak perangkat |
| Konflik data saat sinkronisasi offline | Data hilang atau ganda | Strategi last-write-wins dengan riwayat versi |
| Kebocoran data pribadi | Kehilangan kepercayaan | Enkripsi, audit keamanan, akses minimum |
| Pengguna berhenti memakai setelah beberapa hari | Retensi rendah | Onboarding singkat, ringkasan harian, pengingat lembut |
| Kinerja editor menurun pada catatan panjang | Pengalaman buruk | Pemuatan bertahap dan pengujian beban |

---

## 16. Asumsi & Ketergantungan

- Pengguna memiliki perangkat dengan browser modern atau ponsel pintar.
- Layanan pihak ketiga (email, push notification, OAuth Google) tersedia.
- Tim memiliki akses ke infrastruktur cloud dan anggaran dasar.

---

## 17. Pertanyaan Terbuka

1. Platform pertama yang diprioritaskan: web (PWA), Android, atau iOS?
2. Apakah aplikasi ini untuk penggunaan pribadi saja atau akan dirilis untuk publik?
3. Apakah diperlukan model bisnis (gratis, freemium, berlangganan)?
4. Seberapa penting integrasi Google Calendar pada versi pertama?
5. Apakah catatan membutuhkan enkripsi ujung ke ujung (end-to-end)?
6. Apakah dibutuhkan fitur berbagi atau kolaborasi pada versi mendatang?

---

## 18. Glosarium

| Istilah | Arti |
| --- | --- |
| **PRD** | Product Requirements Document, dokumen kebutuhan produk |
| **MVP** | Minimum Viable Product, versi minimum yang sudah berguna |
| **PWA** | Progressive Web App, aplikasi web yang dapat dipasang dan berjalan offline |
| **Quick add** | Input cepat memakai kalimat bahasa alami |
| **Daily note** | Catatan otomatis per tanggal |
| **Empty state** | Tampilan saat belum ada data |
| **WCAG** | Pedoman aksesibilitas konten web |

---

## 19. Riwayat Dokumen

| Versi | Tanggal | Perubahan | Penulis |
| --- | --- | --- | --- |
| 1.0 | 30 Nov 2026 | Draf awal PRD lengkap | Product Owner |
