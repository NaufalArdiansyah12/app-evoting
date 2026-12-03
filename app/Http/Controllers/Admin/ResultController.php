<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Candidate;
use App\Models\Setting;
use App\Models\Vote;
use Inertia\Inertia;
use Inertia\Response;

class ResultController extends Controller
{
    public function index(): Response
    {
        $setting = Setting::current();
        $isLocked = $setting->isOpen();

        if ($isLocked) {
            return Inertia::render('Admin/Hasil', [
                'locked' => true,
                'statusPemilihan' => $setting->status_pemilihan,
                'totalVotes' => 0,
                'winner' => null,
                'results' => [],
            ]);
        }

        $totalVotes = Vote::count();

        $results = Candidate::withCount('votes')
            ->orderByDesc('votes_count')
            ->orderBy('nomor_urut')
            ->get()
            ->map(function (Candidate $candidate) use ($totalVotes): array {
                $percentage = $totalVotes > 0
                    ? round(($candidate->votes_count / $totalVotes) * 100, 2)
                    : 0.0;

                return [
                    'id' => $candidate->id,
                    'nomor_urut' => $candidate->nomor_urut,
                    'nama' => $candidate->nama,
                    'kelas' => $candidate->kelas,
                    'foto' => $candidate->foto,
                    'votes_count' => $candidate->votes_count,
                    'percentage' => $percentage,
                ];
            })
            ->values();

        $winner = $results->first(fn (array $item) => $item['votes_count'] > 0);

        return Inertia::render('Admin/Hasil', [
            'locked' => false,
            'statusPemilihan' => $setting->status_pemilihan,
            'totalVotes' => $totalVotes,
            'winner' => $winner,
            'results' => $results,
        ]);
    }
}
