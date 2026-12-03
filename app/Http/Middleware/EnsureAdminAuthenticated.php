<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminAuthenticated
{
    /**
     * Ensure the current request is authenticated as an Admin.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::guard('admins')->check()) {
            return redirect()->route('admin.login');
        }

        return $next($request);
    }
}
