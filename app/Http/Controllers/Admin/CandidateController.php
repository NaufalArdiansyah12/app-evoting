<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Candidate;
use App\Models\Setting;
use App\Models\Vote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CandidateController extends Controller
{
    private const UPLOAD_DIR = 'uploads/kandidat';

    public function index(): Response
    {
        return Inertia::render('Admin/Kandidat', [
            'candidates' => Candidate::orderBy('nomor_urut')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nomor_urut' => ['required', 'integer', 'min:1', 'unique:candidates,nomor_urut'],
            'nama' => ['required', 'string', 'max:100'],
            'kelas' => ['required', 'string', 'max:30'],
            'jargon' => ['nullable', 'string', 'max:255'],
            'visi' => ['required', 'string'],
            'misi' => ['required', 'string'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('foto')) {
            $validated['foto'] = $this->storePhoto($request->file('foto'));
        }

        Candidate::create($validated);

        return redirect()->route('admin.candidates.index')
            ->with('success', 'Kandidat berhasil ditambahkan.');
    }

    public function update(Request $request, Candidate $candidate): RedirectResponse
    {
        $validated = $request->validate([
            'nomor_urut' => [
                'required',
                'integer',
                'min:1',
                Rule::unique('candidates', 'nomor_urut')->ignore($candidate->id),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'kelas' => ['required', 'string', 'max:30'],
            'jargon' => ['nullable', 'string', 'max:255'],
            'visi' => ['required', 'string'],
            'misi' => ['required', 'string'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('foto')) {
            $this->deletePhoto($candidate->foto);
            $validated['foto'] = $this->storePhoto($request->file('foto'));
        } else {
            unset($validated['foto']);
        }

        $candidate->update($validated);

        return redirect()->route('admin.candidates.index')
            ->with('success', 'Data kandidat berhasil diperbarui.');
    }

    public function destroy(Candidate $candidate): RedirectResponse
    {
        if (Vote::where('candidate_id', $candidate->id)->exists()) {
            return back()->with('error', 'Kandidat tidak dapat dihapus karena sudah memiliki suara.');
        }

        $setting = Setting::first();
        if ($setting && $setting->isOpen() && Candidate::count() <= 3) {
            return back()->with('error', 'Minimal harus tersedia 3 kandidat selama pemilihan dibuka.');
        }

        $this->deletePhoto($candidate->foto);
        $candidate->delete();

        return redirect()->route('admin.candidates.index')
            ->with('success', 'Kandidat berhasil dihapus.');
    }

    private function storePhoto(UploadedFile $file): string
    {
        $directory = public_path(self::UPLOAD_DIR);
        File::ensureDirectoryExists($directory);

        $filename = Str::uuid()->toString().'.'.$file->getClientOriginalExtension();
        $file->move($directory, $filename);

        return self::UPLOAD_DIR.'/'.$filename;
    }

    private function deletePhoto(?string $path): void
    {
        if (! $path) {
            return;
        }

        $fullPath = public_path($path);
        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }
    }
}
