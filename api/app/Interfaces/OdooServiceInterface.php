<?php

namespace App\Interfaces;

interface OdooServiceInterface
{
    /**
     * Authenticate user with Odoo (database, username, password).
     */
    public function authenticate(string $database, string $username, string $password): array;

    /**
     * Get list of partners (res.partner format).
     */
    public function getPartners(?string $search = null): array;

    /**
     * Get list of products (product.template format).
     */
    public function getProducts(?string $search = null): array;

    /**
     * Get list of orders (sale.order format).
     */
    public function getOrders(): array;

    /**
     * Create a new order with lines (sale.order + sale.order.line).
     */
    public function createOrder(int $partnerId, array $orderLines): array;
}
