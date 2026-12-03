<?php

namespace App\Http\Controllers\Voter;

use App\Http\Controllers\Controller;
use App\Models\Candidate;
use App\Models\Setting;
use App\Models\Vote;
use App\Models\Voter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class VoteController extends Controller
{
    public function index(Request $request): Response
    {
        $voter = Voter::select('id', 'nama', 'kelas')
            ->findOrFail($request->session()->get('voter_id'));

        $candidates = Candidate::orderBy('nomor_urut')->get();

        return Inertia::render('Voter/BilikSuara', [
            'voter' => $voter,
            'candidates' => $candidates,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'candidate_id' => ['required', 'integer', 'exists:candidates,id'],
        ]);

        $voterId = $request->session()->get('voter_id');
        $candidateId = (int) $validated['candidate_id'];

        try {
            DB::transaction(function () use ($voterId, $candidateId): void {
                $setting = Setting::first();
                if (! $setting || ! $setting->isOpen()) {
                    throw new RuntimeException('Pemilihan sudah ditutup.');
                }

                $voter = Voter::where('id', $voterId)->lockForUpdate()->first();
                if (! $voter || $voter->status_memilih === 1) {
                    throw new RuntimeException('Anda sudah menggunakan hak pilih.');
                }

                Vote::create([
                    'voter_id' => $voter->id,
                    'candidate_id' => $candidateId,
                    'created_at' => now(),
                ]);

                $voter->update(['status_memilih' => 1]);
            });
        } catch (RuntimeException $e) {
            $request->session()->forget('voter_id');

            return redirect()->route('voter.login')->with('error', $e->getMessage());
        }

        $request->session()->forget('voter_id');

        return redirect()->route('voter.login')
            ->with('success', 'Terima kasih! Suara Anda berhasil disimpan.');
    }
}
