<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use App\Models\Voter;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureVoterCanVote
{
    /**
     * Ensure a valid, unvoted voter session exists and the election is currently open.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $setting = Setting::first();
        if (! $setting || ! $setting->isOpen()) {
            $request->session()->forget('voter_id');

            return redirect()->route('voter.login')
                ->with('error', 'Pemilihan belum dibuka atau sudah ditutup.');
        }

        $voterId = $request->session()->get('voter_id');
        if (! $voterId) {
            return redirect()->route('voter.login')
                ->with('error', 'Silakan login terlebih dahulu menggunakan Token atau Kartu RFID.');
        }

        $voter = Voter::find($voterId);
        if (! $voter) {
            $request->session()->forget('voter_id');

            return redirect()->route('voter.login')
                ->with('error', 'Token atau Kartu RFID tidak terdaftar.');
        }

        if ($voter->status_memilih === 1) {
            $request->session()->forget('voter_id');

            return redirect()->route('voter.login')
                ->with('error', 'Anda sudah menggunakan hak pilih.');
        }

        return $next($request);
    }
}
