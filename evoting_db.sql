-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Waktu pembuatan: 03 Des 2026 pada 06.52
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `evoting_db`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `admins`
--

CREATE TABLE `admins` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `admins`
--

INSERT INTO `admins` (`id`, `username`, `password`) VALUES
(1, 'admin', '$2y$12$wUaPrOgGQAIuWzTWQ44.MOXnMlMY39RlJO3byMV56UydEK9DmwkS6');

-- --------------------------------------------------------

--
-- Struktur dari tabel `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `candidates`
--

CREATE TABLE `candidates` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nomor_urut` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `kelas` varchar(30) NOT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `jargon` varchar(255) DEFAULT NULL,
  `visi` text NOT NULL,
  `misi` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `candidates`
--

INSERT INTO `candidates` (`id`, `nomor_urut`, `nama`, `kelas`, `foto`, `jargon`, `visi`, `misi`) VALUES
(1, 1, 'Raka Pratama', 'XII RPL 1', 'uploads/kandidat/dcb9cc5d-5560-4f89-8d62-d49d2db25521.png', 'Satu Visi, Seribu Aksi untuk Sekolah Lebih Maju.', 'Mewujudkan organisasi siswa yang aktif, kolaboratif, dan transparan.', '1. Mengoptimalkan program kerja berbasis minat bakat.\r\n2. Membuka forum aspirasi rutin tiap bulan.\r\n3. Memperkuat budaya disiplin dan solidaritas.'),
(2, 2, 'Nadia Putri', 'XII RPL 2', 'uploads/kandidat/110a4a61-c952-42e2-af9f-627fb007fca1.png', 'Kreatif Berkarya, Inklusif Bersama, Berprestasi Nyata.', 'Membangun lingkungan sekolah yang kreatif, inklusif, dan berprestasi.', '1. Menyelenggarakan pekan kreativitas dan teknologi.\r\n2. Mendukung penuh kegiatan ekstrakurikuler.\r\n3. Mengembangkan media informasi digital sekolah.'),
(3, 3, 'Dimas Saputra', 'XI TKJ 1', 'uploads/kandidat/fd131fb0-fc14-40bc-b989-10214eab284f.png', 'Inovasi Tanpa Batas, Kepemimpinan yang Menginspirasi.', 'Menjadikan organisasi sebagai wadah inovasi dan kepemimpinan siswa.', '1. Pelatihan kepemimpinan untuk pengurus baru.\r\n2. Kolaborasi antar kelas dan ekstrakurikuler.\r\n3. Tata kelola kegiatan yang tertib dan terukur.');

-- --------------------------------------------------------

--
-- Struktur dari tabel `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_12_03_000001_create_admins_table', 1),
(5, '2026_12_03_000002_create_candidates_table', 1),
(6, '2026_12_03_000003_create_voters_table', 1),
(7, '2026_12_03_000004_create_votes_table', 1),
(8, '2026_12_03_000005_create_settings_table', 1),
(9, '2026_12_03_000006_add_jargon_to_candidates_table', 2);

-- --------------------------------------------------------

--
-- Struktur dari tabel `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('feS47UJT41ZoicB3jdFJToEfJSXok0oahZbD2b4i', NULL, '127.0.0.1', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJsV1V5WWdyRTh6Rms0a0tiTEdUTHUxcWdYWlBPeXR4QzhGQk1YekJaIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9sb2dpbi1hZG1pbiIsInJvdXRlIjoiYWRtaW4ubG9naW4ifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJwYXNzd29yZF9oYXNoX2FkbWlucyI6IjRmYjdiYmRjMDM1ZGQ4NTE1M2ZiNDU5YWEzZTQ0OGJjN2FkNGVkMTUyYTNiYWJjYjIwZGE1NTU0NDIyOTA0ZGUiLCJ2b3Rlcl9pZCI6NDh9', 1796275988),
('PBbhCNztVQMH4DjaJIlq7VYqdY6QYOVQUYzjtbaE', NULL, '127.0.0.1', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJMZUlqc0g3TUJlaGFIdFhKYWtUSVNkSDM2U3dHbkY3M1JCdlh1V29uIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9hZG1pblwva2FuZGlkYXQiLCJyb3V0ZSI6ImFkbWluLmNhbmRpZGF0ZXMuaW5kZXgifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJwYXNzd29yZF9oYXNoX2FkbWlucyI6IjRmYjdiYmRjMDM1ZGQ4NTE1M2ZiNDU5YWEzZTQ0OGJjN2FkNGVkMTUyYTNiYWJjYjIwZGE1NTU0NDIyOTA0ZGUiLCJsb2dpbl9hZG1pbnNfNTliYTM2YWRkYzJiMmY5NDAxNTgwZjAxNGM3ZjU4ZWE0ZTMwOTg5ZCI6MX0=', 1796273429),
('roL1oXLqLkWQlcp0axnSP1D4cci1RcnhyBfVAQWS', NULL, '127.0.0.1', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiI2bUlDdEZjNjZvR2JubUdqcHkzcEFXU3R4UktEd2Zib29OU1VSWnVzIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9sb2dpbi1hZG1pbiIsInJvdXRlIjoiYWRtaW4ubG9naW4ifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJwYXNzd29yZF9oYXNoX2FkbWlucyI6IjRmYjdiYmRjMDM1ZGQ4NTE1M2ZiNDU5YWEzZTQ0OGJjN2FkNGVkMTUyYTNiYWJjYjIwZGE1NTU0NDIyOTA0ZGUiLCJsb2dpbl9hZG1pbnNfNTliYTM2YWRkYzJiMmY5NDAxNTgwZjAxNGM3ZjU4ZWE0ZTMwOTg5ZCI6MX0=', 1796271505);

-- --------------------------------------------------------

--
-- Struktur dari tabel `settings`
--

CREATE TABLE `settings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `status_pemilihan` enum('dibuka','ditutup') NOT NULL DEFAULT 'ditutup'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `settings`
--

INSERT INTO `settings` (`id`, `status_pemilihan`) VALUES
(1, 'dibuka');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `voters`
--

CREATE TABLE `voters` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nama` varchar(100) NOT NULL,
  `kelas` varchar(30) NOT NULL,
  `token` varchar(50) NOT NULL,
  `rfid_uid` varchar(100) DEFAULT NULL,
  `status_memilih` tinyint(4) NOT NULL DEFAULT 0 COMMENT '0 = Belum memilih, 1 = Sudah memilih'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `voters`
--

INSERT INTO `voters` (`id`, `nama`, `kelas`, `token`, `rfid_uid`, `status_memilih`) VALUES
(18, 'ADELLIO AXCELL ADITYA PRATAMA', 'XII RPL 1', 'GST-001', NULL, 0),
(19, 'ADITYA DEVINZA ANGGARA', 'XII RPL 1', 'GST-002', NULL, 0),
(20, 'AFGANSYAH BAGAS IRSHADI', 'XII RPL 1', 'GST-003', NULL, 0),
(21, 'AGUS PUTRA MAHARDIKA', 'XII RPL 1', 'GST-004', NULL, 0),
(22, 'AHMAD NUR ADZAN ADIYAKSA ALI', 'XII RPL 1', 'GST-005', NULL, 0),
(23, 'AHMAD RAMADAN DANI SETIAWAN', 'XII RPL 1', 'GST-006', NULL, 0),
(24, 'ARLY YULIA AZ ZAHRA', 'XII RPL 1', 'GST-007', NULL, 0),
(25, 'AURORA DITRIA AYU ZAHRA', 'XII RPL 1', 'GST-008', NULL, 0),
(26, 'BIMA SURYA PUTRA ATMAJA', 'XII RPL 1', 'GST-009', NULL, 0),
(27, 'DAFIQ YUSRON HABIBI', 'XII RPL 1', 'GST-010', NULL, 0),
(28, 'DESITA ALYA HARTIKANINGRUM', 'XII RPL 1', 'GST-011', NULL, 0),
(29, 'DEWI LATIFATUL ADKHA', 'XII RPL 2', 'GST-012', NULL, 0),
(30, 'EKA SETYA PURNAMA PUTRA', 'XII RPL 2', 'GST-013', NULL, 0),
(31, 'FIFI AMELIA', 'XII RPL 2', 'GST-014', NULL, 0),
(32, 'GITA OCTAVIA DWI RAHMAWATI', 'XII RPL 2', 'GST-015', NULL, 0),
(33, 'HAYULITA ADRY YURIMA', 'XII RPL 2', 'GST-016', NULL, 0),
(34, 'M.RANGGA DWI PRAMUDYA', 'XII RPL 2', 'GST-017', NULL, 0),
(35, 'MARVEL RIZKY ADITYA', 'XII RPL 2', 'GST-018', NULL, 0),
(36, 'MIKAIL ISKANDAR BANYU BENING', 'XII RPL 2', 'GST-019', NULL, 0),
(37, 'MUHAMMAD AKBAR PERKASA', 'XII RPL 2', 'GST-020', NULL, 0),
(38, 'MUHAMMAD ZUFAR AQIL ATALLAH', 'XII RPL 2', 'GST-021', NULL, 0),
(39, 'NAUFAL ARDIANSYAH', 'XII RPL 2', 'GST-022', '0009464102', 1),
(40, 'NAUFAL MARTINO ADISTAMA', 'XII RPL 3', 'GST-023', NULL, 0),
(41, 'PUTRI PURWANTARI', 'XII RPL 3', 'GST-024', NULL, 0),
(42, 'RAKA ARBILA RADITYA', 'XII RPL 3', 'GST-025', NULL, 0),
(43, 'RENI AULIA FAJARINA', 'XII RPL 3', 'GST-026', NULL, 0),
(44, 'REYVAN JANUAR PRATAMA', 'XII RPL 3', 'GST-027', '0009411569', 1),
(45, 'RISQY RAMADHANI PRATAMA', 'XII RPL 3', 'GST-028', NULL, 0),
(46, 'SAKTI BINTANG PAMUNGKAS', 'XII RPL 3', 'GST-029', '0009393465', 1),
(47, 'SINGGIH WIBOWO ARDIANSYAH', 'XII RPL 3', 'GST-030', '0009393464', 0),
(48, 'TAUFIQ DWI MAULANA', 'XII RPL 3', 'GST-031', NULL, 0),
(49, 'ZULFAN KHAFIDZUL ALFIANSYAH', 'XII RPL 3', 'GST-032', NULL, 0);

-- --------------------------------------------------------

--
-- Struktur dari tabel `votes`
--

CREATE TABLE `votes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `voter_id` bigint(20) UNSIGNED NOT NULL,
  `candidate_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `votes`
--

INSERT INTO `votes` (`id`, `voter_id`, `candidate_id`, `created_at`) VALUES
(11, 39, 2, '2026-12-03 04:00:45'),
(12, 44, 1, '2026-12-03 04:09:45'),
(13, 46, 2, '2026-12-03 04:15:59');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admins_username_unique` (`username`);

--
-- Indeks untuk tabel `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indeks untuk tabel `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indeks untuk tabel `candidates`
--
ALTER TABLE `candidates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `candidates_nomor_urut_unique` (`nomor_urut`);

--
-- Indeks untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indeks untuk tabel `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indeks untuk tabel `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indeks untuk tabel `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indeks untuk tabel `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indeks untuk tabel `voters`
--
ALTER TABLE `voters`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `voters_token_unique` (`token`),
  ADD UNIQUE KEY `voters_rfid_uid_unique` (`rfid_uid`);

--
-- Indeks untuk tabel `votes`
--
ALTER TABLE `votes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `votes_voter_id_unique` (`voter_id`),
  ADD KEY `votes_candidate_id_foreign` (`candidate_id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `admins`
--
ALTER TABLE `admins`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `candidates`
--
ALTER TABLE `candidates`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `settings`
--
ALTER TABLE `settings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `voters`
--
ALTER TABLE `voters`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- AUTO_INCREMENT untuk tabel `votes`
--
ALTER TABLE `votes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `votes`
--
ALTER TABLE `votes`
  ADD CONSTRAINT `votes_candidate_id_foreign` FOREIGN KEY (`candidate_id`) REFERENCES `candidates` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `votes_voter_id_foreign` FOREIGN KEY (`voter_id`) REFERENCES `voters` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
