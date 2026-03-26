<?php

namespace App\Services;

use App\Interfaces\OdooServiceInterface;

/**
 * Future implementation: XML-RPC connection to Odoo (via ripcord or xmlrpc).
 * Replace MockOdooService in AppServiceProvider when Odoo instance is available.
 */
class RealOdooService implements OdooServiceInterface
{
    public function authenticate(string $database, string $username, string $password): array
    {
        // TODO: XML-RPC common.authenticate
        throw new \RuntimeException('RealOdooService: connect Odoo instance first.');
    }

    public function getPartners(?string $search = null): array
    {
        // TODO: XML-RPC res.partner search_read
        throw new \RuntimeException('RealOdooService: connect Odoo instance first.');
    }

    public function getProducts(?string $search = null): array
    {
        // TODO: XML-RPC product.template search_read
        throw new \RuntimeException('RealOdooService: connect Odoo instance first.');
    }

    public function getOrders(): array
    {
        // TODO: XML-RPC sale.order search_read
        throw new \RuntimeException('RealOdooService: connect Odoo instance first.');
    }

    public function createOrder(int $partnerId, array $orderLines): array
    {
        // TODO: XML-RPC sale.order create with sale.order.line
        throw new \RuntimeException('RealOdooService: connect Odoo instance first.');
    }
}
