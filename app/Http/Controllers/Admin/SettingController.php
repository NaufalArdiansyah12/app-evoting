<?php

namespace App\Http\Controllers\Admin;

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

class SettingController extends Controller
{
    public function index(): Response
    {
        $setting = Setting::current();
        $totalPemilih = Voter::count();
        $sudahMemilih = Voter::where('status_memilih', 1)->count();
        $rfidTerdaftar = Voter::whereNotNull('rfid_uid')->where('rfid_uid', '!=', '')->count();

        return Inertia::render('Admin/Pengaturan', [
            'statusPemilihan' => $setting->status_pemilihan,
            'candidateCount' => Candidate::count(),
            'voterCount' => $totalPemilih,
            'votedCount' => $sudahMemilih,
            'rfidCount' => $rfidTerdaftar,
            'voteCount' => Vote::count(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'status_pemilihan' => ['required', 'in:dibuka,ditutup'],
        ]);

        if ($validated['status_pemilihan'] === 'dibuka' && Candidate::count() < 3) {
            return back()->with('error', 'Minimal harus tersedia 3 kandidat sebelum pemilihan dibuka.');
        }

        $setting = Setting::current();
        $setting->update(['status_pemilihan' => $validated['status_pemilihan']]);

        $label = $validated['status_pemilihan'] === 'dibuka' ? 'dibuka' : 'ditutup';

        return back()->with('success', "Status pemilihan berhasil {$label}.");
    }

    public function resetVotes(): RedirectResponse
    {
        $setting = Setting::current();
        if ($setting->isOpen()) {
            return back()->with('error', 'Tutup pemilihan terlebih dahulu sebelum mereset data suara.');
        }

        DB::transaction(function (): void {
            Vote::query()->delete();
            Voter::query()->update(['status_memilih' => 0]);
        });

        return back()->with('success', 'Seluruh data suara berhasil direset. Semua pemilih kembali ke status belum memilih.');
    }
}
