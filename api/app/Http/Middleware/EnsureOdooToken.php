<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class EnsureOdooToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        if (!$token || !Cache::has('odoo_token:' . $token)) {
            return response()->json(['message' => 'Non authentifié.'], 401);
        }
        return $next($request);
    }
}
