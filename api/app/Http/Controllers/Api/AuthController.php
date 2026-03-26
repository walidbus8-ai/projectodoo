<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Interfaces\OdooServiceInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function __construct(
        private OdooServiceInterface $odooService
    ) {}

    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'database' => 'nullable|string|max:255',
            'username' => 'required|string|max:255',
            'password' => 'required|string',
        ]);

        $result = $this->odooService->authenticate(
            $request->input('database', ''),
            $request->input('username'),
            $request->input('password')
        );

        if (!($result['success'] ?? false)) {
            return response()->json($result, 401);
        }

        $token = Str::random(60);
        Cache::put('odoo_token:' . $token, array_merge($result, ['authenticated_at' => now()->toIso8601String()]), now()->addDays(1));

        return response()->json([
            'message' => 'Connexion réussie',
            'token' => $token,
            'user' => [
                'uid' => $result['uid'] ?? null,
                'username' => $result['username'] ?? $request->input('username'),
                'database' => $result['database'] ?? $request->input('database'),
            ],
        ]);
    }
}
