<?php

namespace Database\Seeders;

use App\Models\Candidate;
use App\Models\Setting;
use App\Models\Vote;
use App\Models\Voter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoDataSeeder extends Seeder
{
    /**
     * Populate candidates and real class voter list (all unvoted).
     */
    public function run(): void
    {
        if (Candidate::count() === 0) {
            Candidate::insert([
                [
                    'nomor_urut' => 1,
                    'nama' => 'Raka Pratama',
                    'kelas' => 'XII RPL 1',
                    'foto' => null,
                    'jargon' => 'Satu Visi, Seribu Aksi untuk Sekolah Lebih Maju.',
                    'visi' => 'Mewujudkan organisasi siswa yang aktif, kolaboratif, dan transparan.',
                    'misi' => "1. Mengoptimalkan program kerja berbasis minat bakat.\n2. Membuka forum aspirasi rutin tiap bulan.\n3. Memperkuat budaya disiplin dan solidaritas.",
                ],
                [
                    'nomor_urut' => 2,
                    'nama' => 'Nadia Putri',
                    'kelas' => 'XII RPL 2',
                    'foto' => null,
                    'jargon' => 'Kreatif Berkarya, Inklusif Bersama, Berprestasi Nyata.',
                    'visi' => 'Membangun lingkungan sekolah yang kreatif, inklusif, dan berprestasi.',
                    'misi' => "1. Menyelenggarakan pekan kreativitas dan teknologi.\n2. Mendukung penuh kegiatan ekstrakurikuler.\n3. Mengembangkan media informasi digital sekolah.",
                ],
                [
                    'nomor_urut' => 3,
                    'nama' => 'Dimas Saputra',
                    'kelas' => 'XI TKJ 1',
                    'foto' => null,
                    'jargon' => 'Inovasi Tanpa Batas, Kepemimpinan yang Menginspirasi.',
                    'visi' => 'Menjadikan organisasi sebagai wadah inovasi dan kepemimpinan siswa.',
                    'misi' => "1. Pelatihan kepemimpinan untuk pengurus baru.\n2. Kolaborasi antar kelas dan ekstrakurikuler.\n3. Tata kelola kegiatan yang tertib dan terukur.",
                ],
            ]);
        }

        DB::transaction(function (): void {
            Vote::query()->delete();
            Voter::query()->delete();

            Voter::insert([
                // XII RPL 1
                ['nama' => 'ADELLIO AXCELL ADITYA PRATAMA', 'kelas' => 'XII RPL 1', 'token' => 'GST-001', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'ADITYA DEVINZA ANGGARA', 'kelas' => 'XII RPL 1', 'token' => 'GST-002', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'AFGANSYAH BAGAS IRSHADI', 'kelas' => 'XII RPL 1', 'token' => 'GST-003', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'AGUS PUTRA MAHARDIKA', 'kelas' => 'XII RPL 1', 'token' => 'GST-004', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'AHMAD NUR ADZAN ADIYAKSA ALI', 'kelas' => 'XII RPL 1', 'token' => 'GST-005', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'AHMAD RAMADAN DANI SETIAWAN', 'kelas' => 'XII RPL 1', 'token' => 'GST-006', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'ARLY YULIA AZ ZAHRA', 'kelas' => 'XII RPL 1', 'token' => 'GST-007', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'AURORA DITRIA AYU ZAHRA', 'kelas' => 'XII RPL 1', 'token' => 'GST-008', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'BIMA SURYA PUTRA ATMAJA', 'kelas' => 'XII RPL 1', 'token' => 'GST-009', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'DAFIQ YUSRON HABIBI', 'kelas' => 'XII RPL 1', 'token' => 'GST-010', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'DESITA ALYA HARTIKANINGRUM', 'kelas' => 'XII RPL 1', 'token' => 'GST-011', 'rfid_uid' => null, 'status_memilih' => 0],

                // XII RPL 2
                ['nama' => 'DEWI LATIFATUL ADKHA', 'kelas' => 'XII RPL 2', 'token' => 'GST-012', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'EKA SETYA PURNAMA PUTRA', 'kelas' => 'XII RPL 2', 'token' => 'GST-013', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'FIFI AMELIA', 'kelas' => 'XII RPL 2', 'token' => 'GST-014', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'GITA OCTAVIA DWI RAHMAWATI', 'kelas' => 'XII RPL 2', 'token' => 'GST-015', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'HAYULITA ADRY YURIMA', 'kelas' => 'XII RPL 2', 'token' => 'GST-016', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'M.RANGGA DWI PRAMUDYA', 'kelas' => 'XII RPL 2', 'token' => 'GST-017', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'MARVEL RIZKY ADITYA', 'kelas' => 'XII RPL 2', 'token' => 'GST-018', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'MIKAIL ISKANDAR BANYU BENING', 'kelas' => 'XII RPL 2', 'token' => 'GST-019', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'MUHAMMAD AKBAR PERKASA', 'kelas' => 'XII RPL 2', 'token' => 'GST-020', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'MUHAMMAD ZUFAR AQIL ATALLAH', 'kelas' => 'XII RPL 2', 'token' => 'GST-021', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'NAUFAL ARDIANSYAH', 'kelas' => 'XII RPL 2', 'token' => 'GST-022', 'rfid_uid' => null, 'status_memilih' => 0],

                // XII RPL 3
                ['nama' => 'NAUFAL MARTINO ADISTAMA', 'kelas' => 'XII RPL 3', 'token' => 'GST-023', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'PUTRI PURWANTARI', 'kelas' => 'XII RPL 3', 'token' => 'GST-024', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'RAKA ARBILA RADITYA', 'kelas' => 'XII RPL 3', 'token' => 'GST-025', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'RENI AULIA FAJARINA', 'kelas' => 'XII RPL 3', 'token' => 'GST-026', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'REYVAN JANUAR PRATAMA', 'kelas' => 'XII RPL 3', 'token' => 'GST-027', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'RISQY RAMADHANI PRATAMA', 'kelas' => 'XII RPL 3', 'token' => 'GST-028', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'SAKTI BINTANG PAMUNGKAS', 'kelas' => 'XII RPL 3', 'token' => 'GST-029', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'SINGGIH WIBOWO ARDIANSYAH', 'kelas' => 'XII RPL 3', 'token' => 'GST-030', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'TAUFIQ DWI MAULANA', 'kelas' => 'XII RPL 3', 'token' => 'GST-031', 'rfid_uid' => null, 'status_memilih' => 0],
                ['nama' => 'ZULFAN KHAFIDZUL ALFIANSYAH', 'kelas' => 'XII RPL 3', 'token' => 'GST-032', 'rfid_uid' => null, 'status_memilih' => 0],
            ]);
        });

        Setting::current()->update(['status_pemilihan' => 'dibuka']);
    }
}
