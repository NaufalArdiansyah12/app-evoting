<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Candidate;
use App\Models\Setting;
use App\Models\Vote;
use App\Models\Voter;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalPemilih = Voter::count();
        $sudahMemilih = Voter::where('status_memilih', 1)->count();
        $belumMemilih = Voter::where('status_memilih', 0)->count();
        $totalSuara = Vote::count();
        $partisipasi = round(($sudahMemilih / max($totalPemilih, 1)) * 100, 2);
        $rfidTerdaftar = Voter::whereNotNull('rfid_uid')->where('rfid_uid', '!=', '')->count();

        $participationByClass = Voter::query()
            ->select(
                'kelas',
                DB::raw('COUNT(*) as total'),
                DB::raw('SUM(CASE WHEN status_memilih = 1 THEN 1 ELSE 0 END) as sudah_memilih'),
                DB::raw('SUM(CASE WHEN status_memilih = 0 THEN 1 ELSE 0 END) as belum_memilih')
            )
            ->groupBy('kelas')
            ->orderBy('kelas')
            ->get()
            ->map(function ($row): array {
                $total = (int) $row->total;
                $sudah = (int) $row->sudah_memilih;

                return [
                    'kelas' => $row->kelas,
                    'total' => $total,
                    'sudah_memilih' => $sudah,
                    'belum_memilih' => (int) $row->belum_memilih,
                    'persentase' => round(($sudah / max($total, 1)) * 100, 1),
                ];
            })
            ->values();

        $recentVotes = Vote::query()
            ->join('voters', 'votes.voter_id', '=', 'voters.id')
            ->select('votes.id', 'voters.kelas', 'votes.created_at')
            ->orderByDesc('votes.created_at')
            ->limit(5)
            ->get()
            ->map(fn ($vote): array => [
                'id' => $vote->id,
                'kelas' => $vote->kelas,
                'waktu' => $vote->created_at?->format('H:i') ?? '-',
            ])
            ->values();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_pemilih' => $totalPemilih,
                'sudah_memilih' => $sudahMemilih,
                'belum_memilih' => $belumMemilih,
                'total_suara' => $totalSuara,
                'partisipasi' => $partisipasi,
                'total_kandidat' => Candidate::count(),
                'rfid_terdaftar' => $rfidTerdaftar,
                'hanya_token' => max(0, $totalPemilih - $rfidTerdaftar),
            ],
            'participationByClass' => $participationByClass,
            'recentVotes' => $recentVotes,
            'statusPemilihan' => Setting::first()?->status_pemilihan ?? 'ditutup',
        ]);
    }
}
