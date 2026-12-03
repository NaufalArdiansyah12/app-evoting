<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use App\Models\Voter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $admin = Auth::guard('admins')->user();
        $voterId = $request->session()->get('voter_id');
        $voter = $voterId ? Voter::select('id', 'nama', 'kelas', 'status_memilih')->find($voterId) : null;
        $statusPemilihan = Schema::hasTable('settings')
            ? (Setting::first()?->status_pemilihan ?? 'ditutup')
            : 'ditutup';

        return [
            ...parent::share($request),
            'auth' => [
                'admin' => $admin ? [
                    'id' => $admin->id,
                    'username' => $admin->username,
                ] : null,
                'voter' => $voter,
            ],
            'statusPemilihan' => $statusPemilihan,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
