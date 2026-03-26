<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Interfaces\OdooServiceInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(
        private OdooServiceInterface $odooService
    ) {}

    public function index(): JsonResponse
    {
        $orders = $this->odooService->getOrders();
        return response()->json(['data' => $orders]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'partner_id' => 'required|integer',
            'order_line' => 'required|array|min:1',
            'order_line.*.product_id' => 'required|integer',
            'order_line.*.product_uom_qty' => 'required|numeric|min:0.001',
        ]);

        $result = $this->odooService->createOrder(
            (int) $request->input('partner_id'),
            $request->input('order_line')
        );

        return response()->json($result, 201);
    }
}
