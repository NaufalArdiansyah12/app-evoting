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
    jargon VARCHAR(255) NULL,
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
INSERT INTO settings (id, status_pemilihan) VALUES (1, 'ditutup');
