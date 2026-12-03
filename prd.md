# Product Requirements Document (PRD)

**Aplikasi E-Voting Pemilihan Ketua Organisasi Berbasis Web & RFID**

| Atribut | Detail |
| :--- | :--- |
| **Nama Proyek** | Aplikasi E-Voting Pemilihan Ketua Organisasi (Web & RFID) |
| **Referensi Dokumen** | LKPD / Jobsheet 1 Ujian Praktik ASAS Ganjil (XII RPL 1) |
| **Tech Stack** | Laravel (PHP 8.2+), Inertia.js, React, Tailwind CSS, MySQL/MariaDB |
| **Target Pengguna** | Panitia Pemilihan (Admin) & Siswa Pemilih (Voter) |
| **Format Deliverable** | Folder Proyek `NAUFAL_XIIRPL1_EVOTING`, File Export `evoting_db.sql`, Screenshot Pengujian |

---

## 1. Ringkasan Eksekutif & Tujuan Produk

Aplikasi E-Voting ini adalah sistem pemilihan ketua organisasi sekolah (seperti Ketua OSIS, Ekstrakurikuler, atau Ketua Kelas) secara digital yang mendukung dua metode autentikasi pemilih: **Token Unik** dan **Kartu RFID (UID)**.

### Tujuan Utama
- Menggantikan proses pemungutan suara konvensional dengan bilik suara digital yang cepat, akurat, dan transparan.
- Menjamin prinsip **"Satu Siswa = Satu Akun Pemilih = Satu Suara"** melalui validasi berlapis pada aplikasi (Laravel Transaction & Middleware) serta integritas database (`UNIQUE` constraint).
- Menyediakan kontrol penuh bagi Admin untuk mengelola kandidat, pemilih, status pemilihan (buka/tutup), statistik partisipasi *real-time*, serta *Quick Count* yang terkunci selama pemilihan berlangsung.

---

## 2. Arsitektur Tech Stack & Konvensi Implementasi

| Lapisan | Teknologi | Peran & Implementasi Teknis |
| :--- | :--- | :--- |
| **Backend Framework** | Laravel (PHP 8.2+) | Routing, Controller, Form Request Validation, Eloquent ORM, Database Transactions, Middleware proteksi akses. |
| **Bridge / SPA Adapter** | Inertia.js | Menghubungkan controller Laravel langsung ke komponen halaman React tanpa perlu membangun REST API terpisah. |
| **Frontend UI** | React + Tailwind CSS | Antarmuka reaktif untuk Bilik Suara, *auto-focus* scanner RFID, modal konfirmasi pilih, dan grafik hasil. |
| **Database** | MySQL / MariaDB (`evoting_db`) | Penyimpanan relasional dengan `UNIQUE` index pada `token`, `rfid_uid`, dan `votes.voter_id`. |
| **Grafik & Visualisasi** | Chart.js (`react-chartjs-2`) atau Recharts | Menampilkan diagram batang/donat perolehan suara kandidat pada halaman *Quick Count*. |
| **Hardware Input** | USB RFID Reader (Keyboard-Wedge) | Mengirimkan karakter UID kartu diikuti tombol `Enter` langsung ke `<input>` React yang sedang aktif (disertai opsi input manual untuk simulasi). |

### Catatan Kesesuaian Aturan Jobsheet pada Laravel
- **Keamanan Password:** Password admin wajib menggunakan `Hash::make()` (Bcrypt/Argon2, setara `password_hash()`) dan diverifikasi melalui `Auth::attempt()` / `Hash::check()` (setara `password_verify()`).
- **Pemisahan Session:** Gunakan *auth guard* bawaan Laravel (`admins`) untuk Admin, dan *custom session guard* / *session key* terisolasi (`session('voter_id')`) untuk Pemilih agar keduanya tidak saling bertabrakan.
- **Struktur Tabel:** Nama tabel dan kolom tetap mengikuti spesifikasi jobsheet (`admins`, `candidates`, `voters`, `votes`, `settings`) agar hasil export `evoting_db.sql` sesuai dengan standar penilaian.

---

## 3. Peran Pengguna (User Roles)

### Admin (Panitia Pemilihan)
- Login menggunakan `username` dan `password`.
- Mengelola data kandidat (CRUD + upload foto).
- Mengelola data pemilih, generate token unik, dan mendaftarkan UID RFID.
- Mengatur status pemilihan (dibuka atau ditutup).
- Memantau statistik partisipasi dan membuka *Quick Count* setelah pemilihan ditutup.

### Pemilih (Siswa)
- Login menggunakan **Token Unik** atau **Kartu RFID** (tanpa password).
- Melihat profil, visi, dan misi seluruh kandidat di bilik suara.
- Memilih tepat 1 kandidat dengan konfirmasi eksplisit.
- Otomatis logout dan hak pilih terkunci permanen setelah suara tersimpan.

---

## 4. Spesifikasi Fungsional & Alur Setiap Fitur

### Fitur 1: Autentikasi Admin & Proteksi Rute
- **Halaman:** `/login-admin` (`Auth/AdminLogin.jsx`)
- **Alur Kerja:**
  1. Admin memasukkan `username` dan `password`.
  2. `AdminAuthController@login` memvalidasi input dan mencocokkan kredensial menggunakan `Hash::check()` terhadap tabel `admins`.
  3. Jika valid, Laravel melakukan `session()->regenerate()`, menyimpan sesi admin, dan mengarahkan ke `/admin/dashboard`.
  4. Seluruh rute `/admin/*` dilindungi middleware `AdminAuth`; akses tanpa sesi valid akan diarahkan kembali ke `/login-admin`.

### Fitur 2: Manajemen Kandidat (Admin)
- **Halaman:** `/admin/kandidat` (`Admin/Kandidat/Index.jsx`)
- **Aturan Bisnis:** Minimal harus tersedia **3 kandidat** sebelum pemilihan dibuka.
- **Alur Kerja:**
  1. Admin dapat melihat daftar kandidat yang diurutkan berdasarkan `nomor_urut`.
  2. **Tambah/Edit Kandidat:** Admin mengisi `nomor_urut`, `nama`, `kelas`, `visi`, `misi`, dan mengunggah file gambar (`foto`, validasi `jpg/jpeg/png/webp`, maks. 2MB).
  3. File foto disimpan ke `public/uploads/kandidat/` (agar selaras dengan struktur folder jobsheet) dan path/nama filenya disimpan di kolom `foto`.
  4. **Hapus Kandidat:** Menghapus record dari tabel `candidates` sekaligus menghapus file foto lama di direktori penyimpanan.

### Fitur 3: Manajemen Pemilih, Generator Token, & Pendaftaran RFID (Admin)
- **Halaman:** `/admin/pemilih` (`Admin/Pemilih/Index.jsx`)
- **Aturan Bisnis:** Satu siswa hanya boleh memiliki satu baris data di tabel `voters` yang menghubungkan `token` dan `rfid_uid` secara bersamaan.
- **Alur Kerja:**
  1. **Tambah/Ubah Siswa:** Admin menginput `nama` dan `kelas`.
  2. **Buat Token Unik:** Admin dapat menekan tombol **"Generate Token"** di React (atau otomatis saat simpan) yang memanggil endpoint `buat-token` untuk menghasilkan kode alfanumerik unik (contoh: `EV001A` atau 6 karakter acak) dan memastikan belum ada di kolom `voters.token`.
  3. **Daftarkan UID RFID:** Admin membuka modal **"Scan Kartu RFID"** pada baris siswa tertentu. Input field pada modal otomatis fokus (`autoFocus`); saat kartu ditempelkan ke reader (atau diketik manual saat simulasi), sistem memvalidasi keunikan `rfid_uid` di database dan menyimpannya ke kolom `rfid_uid` siswa tersebut. Kolom `rfid_uid` boleh dikosongkan (`NULL`) jika pemilih hanya menggunakan token.
  4. Admin dapat melihat status setiap siswa (*Belum Memilih* / *Sudah Memilih*).

### Fitur 4: Pengaturan Status Pemilihan (Admin)
- **Halaman:** `/admin/pengaturan` (`Admin/Pengaturan.jsx`)
- **Alur Kerja:**
  1. Admin melihat status pemilihan saat ini (`dibuka` atau `ditutup`) dari tabel `settings`.
  2. Admin dapat menekan tombol **"Buka Pemilihan"** (mengubah nilai menjadi `'dibuka'`) atau **"Tutup Pemilihan"** (mengubah nilai menjadi `'ditutup'`).
  3. Perubahan status langsung berdampak pada akses login pemilih, bilik suara, dan pembukaan akses halaman *Quick Count*.

### Fitur 5: Halaman Login Pemilih (Token & RFID)
- **Halaman:** `/` atau `/login-pemilih` (`Voter/Login.jsx`)
- **Alur Kerja:**
  1. Antarmuka menyediakan 2 tab/pilihan mode: **Login Token** dan **Login RFID** (dengan kolom input yang langsung *auto-focus* saat tab RFID dipilih agar siap menerima input *keyboard-wedge* dari RFID reader maupun ketikan simulasi).
  2. Pemilih memasukkan Token atau menempelkan kartu RFID (mengirimkan form via `POST /login-pemilih` atau `POST /login-rfid`).
  3. **Validasi Backend Berurutan:**
     - **Cek Status Pemilihan:** Ambil `settings.status_pemilihan`. Jika `'ditutup'`, tolak dengan pesan: *"Pemilihan belum dibuka atau sudah ditutup."*
     - **Cek Identitas:** Cari record di tabel `voters` berdasarkan `token` (jika mode token) atau `rfid_uid` (jika mode RFID). Jika tidak ditemukan, tolak dengan pesan: *"Token atau Kartu RFID tidak terdaftar."*
     - **Cek Hak Pilih:** Periksa `voter.status_memilih`. Jika bernilai `1`, tolak dengan pesan: *"Anda sudah menggunakan hak pilih."*
  4. Jika semua lolos, simpan `voter_id` ke session (`session(['voter_id' => $voter->id])`) dan arahkan ke `/pemilih/kandidat`.

### Fitur 6: Bilik Suara Digital & Pencegahan Double Voting
- **Halaman:** `/pemilih/kandidat` (`Voter/BilikSuara.jsx`) & Endpoint `POST /pemilih/simpan-suara`
- **Alur Kerja:**
  1. Middleware `VoterAuth` memastikan ada `voter_id` di session, `status_pemilihan === 'dibuka'`, dan `status_memilih === 0`.
  2. React menampilkan kartu kandidat (Foto, Nomor Urut, Nama, Kelas, Visi, Misi).
  3. Pemilih mengklik **"Pilih Kandidat"** → muncul Modal Konfirmasi (*"Apakah Anda yakin memilih Kandidat No. X? Pilihan tidak dapat diubah."*).
  4. Saat pemilih mengonfirmasi, frontend mengirim `candidate_id` ke `VoteController@store` (dengan proteksi *double-click* `disabled` state di tombol submit).

#### Mekanisme Anti-Double Voting di Backend (Transaksi Database)
```php
DB::transaction(function () use ($voterId, $candidateId) {
    // 1. Cek status pemilihan masih dibuka
    $setting = Setting::first();
    if (!$setting || $setting->status_pemilihan !== 'dibuka') {
        throw new \Exception('Pemilihan sudah ditutup.');
    }

    // 2. Lock baris pemilih (SELECT ... FOR UPDATE) untuk mencegah race condition
    $voter = Voter::where('id', $voterId)->lockForUpdate()->first();
    if (!$voter || $voter->status_memilih == 1) {
        throw new \Exception('Anda sudah menggunakan hak pilih.');
    }

    // 3. Simpan suara (akan gagal otomatis jika melanggar UNIQUE voter_id)
    Vote::create([
        'voter_id'     => $voter->id,
        'candidate_id' => $candidateId,
        'created_at'   => now(),
    ]);

    // 4. Kunci status pemilih
    $voter->update(['status_memilih' => 1]);
});
```

- Setelah transaksi sukses, backend menghapus session pemilih (`session()->forget('voter_id')`), lalu mengarahkan ke halaman konfirmasi selesai / halaman login dengan notifikasi sukses.
- Jika pemilih menekan tombol *Back* di browser atau mencoba login ulang memakai Token maupun RFID, sistem otomatis menolak karena `status_memilih = 1` dan `voter_id` sudah tercatat di `votes`.

### Fitur 7: Dashboard Statistik Admin
- **Halaman:** `/admin/dashboard` (`Admin/Dashboard.jsx`)
- **Data yang Ditampilkan (Real-time dari Query):**
  - **Total Pemilih:** `COUNT(*)` dari tabel `voters`.
  - **Sudah Memilih:** `COUNT(*)` dari `voters` dengan `status_memilih = 1`.
  - **Belum Memilih:** `COUNT(*)` dari `voters` dengan `status_memilih = 0`.
  - **Total Suara Masuk:** `COUNT(*)` dari tabel `votes`.
  - **Persentase Partisipasi:** `($sudahMemilih / max($totalPemilih, 1)) * 100` (dibulatkan 2 desimal).

### Fitur 8: Quick Count & Grafik Hasil Pemilihan
- **Halaman:** `/admin/hasil` (`Admin/Hasil.jsx`)
- **Aturan Bisnis:**
  - Hanya dapat diakses oleh Admin.
  - **Terkunci selama pemilihan berlangsung:** Jika `settings.status_pemilihan === 'dibuka'`, halaman tidak menampilkan angka perolehan suara/grafik, melainkan pesan informasi bahwa *Quick Count* baru terbuka setelah pemilihan ditutup di menu Pengaturan.
  - Tidak boleh menampilkan `rfid_uid` siswa di halaman ini.
- **Data yang Ditampilkan (Saat Status = `'ditutup'`):**
  - Badge/Kartu Kandidat dengan Suara Terbanyak (Pemenang).
  - Rincian per kandidat: Foto, Nomor Urut, Nama, Jumlah Suara (`COUNT(votes.id)`), dan Persentase Suara.
  - Grafik interaktif (*Bar Chart* / *Doughnut Chart*) perbandingan suara antar kandidat.

---

## 5. Skema Database (`evoting_db`)

### Entity-Relationship Diagram (ERD)
```text
+------------------+       +-------------------------+
|     settings     |       |         admins          |
+------------------+       +-------------------------+
| PK id            |       | PK id                   |
|    status_       |       |    username             |
|    pemilihan     |       |    password             |
+------------------+       +-------------------------+

+------------------+       +-------------------------+       +------------------+
|      voters      |       |          votes          |       |    candidates    |
+------------------+       +-------------------------+       +------------------+
| PK id            |1     1| PK id                   |*     1| PK id            |
|    nama          |-------| UK voter_id             |-------|    nomor_urut    |
|    kelas         |       | FK candidate_id         |       |    nama          |
| UK token         |       |    created_at           |       |    kelas         |
| UK rfid_uid      |       +-------------------------+       |    foto          |
|    status_       |                                         |    visi          |
|    memilih       |                                         |    misi          |
+------------------+                                         +------------------+
```

### Struktur Tabel SQL Lengkap (`evoting_db.sql`)
```sql
CREATE DATABASE IF NOT EXISTS evoting_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE evoting_db;

-- 1. Tabel admins
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- 2. Tabel candidates
CREATE TABLE candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nomor_urut INT NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    kelas VARCHAR(30) NOT NULL,
    foto VARCHAR(255) NULL,
    visi TEXT NOT NULL,
    misi TEXT NOT NULL
) ENGINE=InnoDB;

-- 3. Tabel voters
CREATE TABLE voters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    kelas VARCHAR(30) NOT NULL,
    token VARCHAR(50) NOT NULL UNIQUE,
    rfid_uid VARCHAR(100) NULL UNIQUE,
    status_memilih TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 = Belum memilih, 1 = Sudah memilih'
) ENGINE=InnoDB;

-- 4. Tabel votes
CREATE TABLE votes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    voter_id INT NOT NULL UNIQUE,
    candidate_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_votes_voter FOREIGN KEY (voter_id) REFERENCES voters(id) ON DELETE RESTRICT,
    CONSTRAINT fk_votes_candidate FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Tabel settings
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    status_pemilihan ENUM('dibuka', 'ditutup') NOT NULL DEFAULT 'ditutup'
) ENGINE=InnoDB;

-- Data awal (Seeder dasar)
INSERT INTO settings (id, status_pemilihan) VALUES (1, 'dibuka');
```

> **Catatan:** Pada tabel `admins`, `candidates`, `voters`, `votes`, dan `settings`, pastikan di Model Eloquent masing-masing ditambahkan `public $timestamps = false;` agar tidak terjadi error kolom `updated_at` / `created_at` yang tidak ada pada skema tabel jobsheet.

---

## 6. Struktur Proyek Laravel + Inertia + React

Pemetaan dari struktur jobsheet ke arsitektur Laravel + Inertia.js + React:

```text
NAUFAL_XIIRPL1_EVOTING/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Admin/
│   │   │   │   ├── DashboardController.php
│   │   │   │   ├── CandidateController.php
│   │   │   │   ├── VoterController.php       # CRUD pemilih, generate token, daftar RFID
│   │   │   │   ├── SettingController.php     # Buka / tutup pemilihan
│   │   │   │   └── ResultController.php      # Quick count & grafik
│   │   │   ├── Auth/
│   │   │   │   ├── AdminAuthController.php
│   │   │   │   └── VoterAuthController.php   # Login token & login RFID
│   │   │   └── Voter/
│   │   │       └── VoteController.php        # Bilik suara & simpan suara (DB Transaction)
│   │   └── Middleware/
│   │       ├── EnsureAdminAuthenticated.php
│   │       └── EnsureVoterCanVote.php
│   └── Models/
│       ├── Admin.php
│       ├── Candidate.php
│       ├── Voter.php
│       ├── Vote.php
│       └── Setting.php
├── database/
│   └── evoting_db.sql                        # File export SQL siap kumpul
├── public/
│   └── uploads/
│       └── kandidat/                         # Penyimpanan foto kandidat
├── resources/
│   └── js/
│       ├── Layouts/
│       │   ├── AdminLayout.jsx
│       │   └── VoterLayout.jsx
│       └── Pages/
│           ├── Auth/
│           │   └── AdminLogin.jsx
│           ├── Admin/
│           │   ├── Dashboard.jsx
│           │   ├── Kandidat.jsx
│           │   ├── Pemilih.jsx
│           │   ├── Pengaturan.jsx
│           │   └── Hasil.jsx
│           └── Voter/
│               ├── Login.jsx                 # Dual-mode: Token & RFID auto-focus
│               └── BilikSuara.jsx            # Daftar kandidat + Modal konfirmasi
└── routes/
    └── web.php
```

---

## 7. Rencana Pengujian & Kriteria Penerimaan (Acceptance Criteria)

Sebelum melakukan export database dan pengemasan folder, pastikan seluruh skenario berikut lulus:

### 1. Autentikasi & Otorisasi
- [ ] Admin gagal login dengan password salah; berhasil login dengan password valid yang ter-hash (`password_verify`).
- [ ] URL `/admin/*` tidak dapat dibuka tanpa login admin; `/pemilih/kandidat` tidak dapat dibuka tanpa session pemilih yang sah.

### 2. Manajemen Data Master
- [ ] Admin dapat menambah, mengubah, menghapus kandidat beserta fotonya (minimal 3 kandidat terinput).
- [ ] Admin dapat menambah siswa, men-generate token unik, dan mendaftarkan UID RFID pada baris siswa yang sama; sistem menolak jika token atau UID RFID duplikat.

### 3. Alur Login Pemilih
- [ ] Login menggunakan Token valid berhasil masuk ke bilik suara.
- [ ] Login menggunakan UID RFID valid (baik via scan maupun input manual simulasi) berhasil masuk ke bilik suara.
- [ ] Token/UID tidak terdaftar ditolak dengan pesan error yang jelas.

### 4. Integritas Pemilihan & Anti-Double Voting
- [ ] Saat `status_pemilihan = 'ditutup'`, pemilih ditolak masuk dan tidak bisa mengirim suara.
- [ ] Setelah pemilih memilih 1 kandidat dan mengonfirmasi, `votes` bertambah 1 baris dan `voters.status_memilih` berubah menjadi `1`.
- [ ] Pemilih yang sudah memilih mencoba login kembali memakai Token maupun Kartu RFID → ditolak (*"Anda sudah menggunakan hak pilih"*).
- [ ] Pengiriman request `POST /pemilih/simpan-suara` secara bersamaan (*concurrent*) untuk `voter_id` yang sama tetap hanya menyimpan 1 suara karena `lockForUpdate()` dan constraint `UNIQUE` pada `votes.voter_id`.

### 5. Dashboard & Quick Count
- [ ] Statistik dashboard (total pemilih, sudah memilih, belum memilih, suara masuk, persentase) menghitung secara akurat.
- [ ] Halaman *Quick Count* menyembunyikan hasil dan grafik selama pemilihan masih `'dibuka'`, dan baru menampilkannya setelah status diubah menjadi `'ditutup'`.
