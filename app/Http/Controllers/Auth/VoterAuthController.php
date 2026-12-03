<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\Voter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VoterAuthController extends Controller
{
    public function showLogin(Request $request): Response|RedirectResponse
    {
        $setting = Setting::first();
        if ($setting && $setting->isOpen() && $request->session()->has('voter_id')) {
            $voter = Voter::find($request->session()->get('voter_id'));
            if ($voter && $voter->status_memilih === 0) {
                return redirect()->route('voter.ballot');
            }
        }

        return Inertia::render('Voter/Login', [
            'statusPemilihan' => $setting?->status_pemilihan ?? 'ditutup',
        ]);
    }

    public function loginToken(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string', 'max:50'],
        ]);

        $voter = Voter::where('token', trim($validated['token']))->first();

        return $this->authenticateVoter($request, $voter);
    }

    public function loginRfid(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'rfid_uid' => ['required', 'string', 'max:100'],
        ]);

        $voter = Voter::where('rfid_uid', trim($validated['rfid_uid']))->first();

        return $this->authenticateVoter($request, $voter);
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('voter_id');

        return redirect()->route('voter.login');
    }

    /**
     * Validate election status, voter existence, and voting eligibility sequentially.
     */
    private function authenticateVoter(Request $request, ?Voter $voter): RedirectResponse
    {
        $setting = Setting::first();
        if (! $setting || ! $setting->isOpen()) {
            return back()->with('error', 'Pemilihan belum dibuka atau sudah ditutup.');
        }

        if (! $voter) {
            return back()->with('error', 'Token atau Kartu RFID tidak terdaftar.');
        }

        if ($voter->status_memilih === 1) {
            return back()->with('error', 'Anda sudah menggunakan hak pilih.');
        }

        $request->session()->put('voter_id', $voter->id);

        return redirect()->route('voter.ballot');
    }
}
