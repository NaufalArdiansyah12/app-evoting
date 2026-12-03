# Aplikasi E-Voting Pemilihan Ketua Organisasi (Web & RFID)

Aplikasi pemungutan suara digital berbasis web untuk pemilihan ketua organisasi sekolah (OSIS/ekstrakurikuler/ketua kelas) yang mendukung dua metode login pemilih: **Token Unik** dan **Kartu RFID (UID)**, dengan prinsip **1 Siswa = 1 Akun = 1 Suara**.

---

## Teknologi yang Digunakan

- **Backend:** Laravel 13 (PHP 8.3+)
- **Frontend:** React 19 + Inertia.js + Tailwind CSS v4 (Vite)
- **Database:** MySQL / MariaDB (atau SQLite)
- **Perangkat Tambahan (Opsional):** USB RFID Reader (*keyboard-wedge*, mendukung input manual untuk simulasi)

---

## Cara Instalasi & Menjalankan Aplikasi

1. **Install dependency PHP & JavaScript:**
   ```bash
   composer install
   npm install
   ```

2. **Siapkan file `.env` dan *application key*:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Sesuaikan konfigurasi database (`DB_CONNECTION`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) di file `.env`.

3. **Jalankan migrasi & seeder database:**
   ```bash
   php artisan migrate --seed
   ```
   Perintah di atas membuat tabel serta akun Admin default dan pengaturan awal (`status_pemilihan = ditutup`).

4. **(Opsional) Isi data demo kandidat & pemilih:**
   ```bash
   php artisan db:seed --class=DemoDataSeeder
   ```
   Seeder ini mengisi 3 kandidat contoh, 32 data siswa (`GST-001` s.d. `GST-032`), dan langsung mengatur status pemilihan menjadi **`dibuka`**.

5. **Jalankan server aplikasi:**
   ```bash
   # Terminal 1 — Backend Laravel
   php artisan serve

   # Terminal 2 — Frontend Vite (development)
   npm run dev
   ```
   Atau untuk *production build*:
   ```bash
   npm run build
   php artisan serve
   ```

---

## Akun Login

### 1. Akun Admin (Panitia Pemilihan)
- **URL Login:** `/login-admin`
- **Username:** `admin`
- **Password:** `admin123`

> Dibuat otomatis oleh `DatabaseSeeder`.

### 2. Akun Pemilih (Siswa)
- **URL Login:** `/` atau `/login-pemilih`
- **Metode Login:** Menggunakan **Token Unik** atau **Kartu RFID (UID)** tanpa password.
- **Contoh Token Demo (dari `DemoDataSeeder`):**
  - `GST-001` — ADELLIO AXCELL ADITYA PRATAMA (XII RPL 1)
  - `GST-002` — ADITYA DEVINZA ANGGARA (XII RPL 1)
  - `GST-012` — DEWI LATIFATUL ADKHA (XII RPL 2)
  - `GST-023` — NAUFAL MARTINO ADISTAMA (XII RPL 3)
  - *(Tersedia lengkap dari `GST-001` hingga `GST-032`)*

> Catatan: Secara default di `DemoDataSeeder`, kolom `rfid_uid` bernilai `null`. Admin dapat mendaftarkan UID kartu RFID ke masing-masing siswa melalui menu **Manajemen Pemilih**.

---

## Panduan Penggunaan Fitur

### A. Untuk Admin (Panitia Pemilihan)

1. **Login Admin**
   - Buka `/login-admin`, masukkan username dan password admin, lalu klik masuk untuk menuju `/admin/dashboard`.

2. **Dashboard Statistik (`/admin/dashboard`)**
   - Memantau jumlah total pemilih terdaftar, jumlah siswa yang sudah memilih, jumlah yang belum memilih, dan persentase partisipasi secara *real-time*.

3. **Manajemen Kandidat (`/admin/kandidat`)**
   - Tambah, edit, atau hapus data kandidat (nomor urut, nama, kelas, jargon, visi, misi, dan foto).
   - Minimal tersedia **3 kandidat** sebelum pemilihan dibuka.

4. **Manajemen Pemilih, Token, & RFID (`/admin/pemilih`)**
   - Tambah, edit, atau hapus data siswa (`nama` dan `kelas`).
   - **Buat Token Unik:** Klik tombol generate token untuk membuat kode token acak yang unik bagi siswa.
   - **Daftarkan Kartu RFID:** Pilih siswa, buka menu pendaftaran RFID, lalu tempelkan kartu ke USB RFID Reader (atau ketik UID secara manual untuk simulasi) dan simpan.
   - Pantau status setiap siswa (*Belum Memilih* / *Sudah Memilih*).

5. **Pengaturan Pemilihan (`/admin/pengaturan`)**
   - Mengubah status pemilihan menjadi **Dibuka** (siswa bisa login & memilih) atau **Ditutup** (akses login & bilik suara dikunci).
   - Tersedia fitur **Reset Suara** jika ingin mengulang simulasi pemilihan dari awal.

6. **Hasil & Quick Count (`/admin/hasil`)**
   - Menampilkan grafik dan rincian perolehan suara masing-masing kandidat.

---

### B. Untuk Pemilih (Siswa)

1. **Login ke Bilik Suara (`/` atau `/login-pemilih`)**
   - Pastikan status pemilihan di pojok kanan atas menunjukkan **Pemilihan dibuka**.
   - **Via Token:** Pilih tab **Login Token**, masukkan token unik (mis. `GST-001`), lalu klik **Masuk ke Bilik Suara**.
   - **Via RFID:** Pilih tab **Login RFID**, tempelkan kartu RFID ke reader (kolom input sudah otomatis fokus), atau ketik UID secara manual lalu tekan `Enter` / klik **Masuk dengan RFID**.

2. **Melihat Kandidat & Memilih (`/pemilih/kandidat`)**
   - Di halaman Bilik Suara Digital, siswa dapat melihat foto, nomor urut, nama, kelas, jargon, visi, dan misi setiap kandidat (bisa berpindah kandidat dengan tombol panah kiri/kanan).
   - Klik tombol **Pilih Kandidat**, lalu periksa kembali pilihan pada jendela konfirmasi.
   - Klik konfirmasi untuk mengirim suara.

3. **Selesai & Keamanan Anti-Double Voting**
   - Setelah suara tersimpan, sistem otomatis mengeluarkan siswa (*logout*) dan mengunci hak pilihnya (`status_memilih = 1` serta `voter_id` unik di tabel `votes`).
   - Jika siswa mencoba login ulang dengan Token maupun RFID yang sama, sistem akan menolak dengan pesan bahwa hak pilih sudah digunakan.

---

## Ringkasan Rute Utama

| Peran | Rute | Keterangan |
| :--- | :--- | :--- |
| Pemilih | `/` atau `/login-pemilih` | Halaman login pemilih (Token & RFID) |
| Pemilih | `/pemilih/kandidat` | Bilik suara digital |
| Admin | `/login-admin` | Halaman login admin |
| Admin | `/admin/dashboard` | Statistik partisipasi pemilihan |
| Admin | `/admin/kandidat` | Kelola data kandidat |
| Admin | `/admin/pemilih` | Kelola data pemilih, token, & UID RFID |
| Admin | `/admin/pengaturan` | Buka/tutup pemilihan & reset suara |
| Admin | `/admin/hasil` | Halaman hasil & Quick Count |
