<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Voter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VoterController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Pemilih', [
            'voters' => Voter::orderByDesc('id')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'kelas' => ['required', 'string', 'max:30'],
            'token' => ['nullable', 'string', 'max:50', 'unique:voters,token'],
            'rfid_uid' => ['nullable', 'string', 'max:100', 'unique:voters,rfid_uid'],
        ]);

        $token = ! empty($validated['token'])
            ? trim($validated['token'])
            : $this->generateUniqueToken();

        $rfidUid = ! empty($validated['rfid_uid'])
            ? trim($validated['rfid_uid'])
            : null;

        Voter::create([
            'nama' => $validated['nama'],
            'kelas' => $validated['kelas'],
            'token' => $token,
            'rfid_uid' => $rfidUid,
            'status_memilih' => 0,
        ]);

        return redirect()->route('admin.voters.index')
            ->with('success', 'Data pemilih berhasil ditambahkan.');
    }

    public function update(Request $request, Voter $voter): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'kelas' => ['required', 'string', 'max:30'],
            'token' => [
                'required',
                'string',
                'max:50',
                Rule::unique('voters', 'token')->ignore($voter->id),
            ],
            'rfid_uid' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('voters', 'rfid_uid')->ignore($voter->id),
            ],
        ]);

        $voter->update([
            'nama' => $validated['nama'],
            'kelas' => $validated['kelas'],
            'token' => trim($validated['token']),
            'rfid_uid' => ! empty($validated['rfid_uid']) ? trim($validated['rfid_uid']) : null,
        ]);

        return redirect()->route('admin.voters.index')
            ->with('success', 'Data pemilih berhasil diperbarui.');
    }

    public function generateToken(): JsonResponse
    {
        return response()->json([
            'token' => $this->generateUniqueToken(),
        ]);
    }

    public function regenerateVoterToken(Voter $voter): RedirectResponse
    {
        if ($voter->status_memilih === 1) {
            return back()->with('error', 'Token tidak dapat diubah karena pemilih sudah menggunakan hak pilih.');
        }

        $voter->update(['token' => $this->generateUniqueToken()]);

        return back()->with('success', 'Token baru berhasil dibuat.');
    }

    public function registerRfid(Request $request, Voter $voter): RedirectResponse
    {
        $validated = $request->validate([
            'rfid_uid' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('voters', 'rfid_uid')->ignore($voter->id),
            ],
        ]);

        $voter->update([
            'rfid_uid' => ! empty($validated['rfid_uid']) ? trim($validated['rfid_uid']) : null,
        ]);

        return back()->with('success', 'UID RFID berhasil disimpan.');
    }

    public function destroy(Voter $voter): RedirectResponse
    {
        if ($voter->status_memilih === 1) {
            return back()->with('error', 'Pemilih tidak dapat dihapus karena sudah menggunakan hak pilih.');
        }

        $voter->delete();

        return redirect()->route('admin.voters.index')
            ->with('success', 'Data pemilih berhasil dihapus.');
    }

    private function generateUniqueToken(): string
    {
        do {
            $token = 'EV'.Str::upper(Str::random(4));
        } while (Voter::where('token', $token)->exists());

        return $token;
    }
}
