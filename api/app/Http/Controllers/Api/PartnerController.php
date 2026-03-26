<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Interfaces\OdooServiceInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PartnerController extends Controller
{
    public function __construct(
        private OdooServiceInterface $odooService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $partners = $this->odooService->getPartners($search);
        return response()->json(['data' => $partners]);
    }
}
