<?php

namespace App\Services;

use App\Interfaces\OdooServiceInterface;

class MockOdooService implements OdooServiceInterface
{
    private array $partners;
    private array $products;
    private array $orders;
    private int $orderIdCounter = 100;

    public function __construct()
    {
        $this->partners = $this->buildPartners();
        $this->products = $this->buildProducts();
        $this->orders = $this->buildOrders();
    }

    public function authenticate(string $database, string $username, string $password): array
    {
        if (empty($username) || empty($password)) {
            return ['success' => false, 'message' => 'Identifiants requis'];
        }
        return [
            'success' => true,
            'uid' => 2,
            'user_context' => ['lang' => 'fr_FR', 'tz' => 'Europe/Paris'],
            'database' => $database ?: 'odoo_demo',
            'username' => $username,
        ];
    }

    public function getPartners(?string $search = null): array
    {
        $list = $this->partners;
        if ($search !== null && $search !== '') {
            $q = mb_strtolower($search);
            $list = array_values(array_filter($list, function ($p) use ($q) {
                return str_contains(mb_strtolower($p['name'] ?? ''), $q)
                    || str_contains(mb_strtolower($p['email'] ?? ''), $q)
                    || str_contains(mb_strtolower($p['street'] ?? ''), $q);
            }));
        }
        return $list;
    }

    public function getProducts(?string $search = null): array
    {
        $list = $this->products;
        if ($search !== null && $search !== '') {
            $q = mb_strtolower($search);
            $list = array_values(array_filter($list, function ($p) use ($q) {
                return str_contains(mb_strtolower($p['name'] ?? ''), $q)
                    || str_contains(mb_strtolower($p['default_code'] ?? ''), $q);
            }));
        }
        return $list;
    }

    public function getOrders(): array
    {
        return $this->orders;
    }

    public function createOrder(int $partnerId, array $orderLines): array
    {
        $partner = collect($this->partners)->firstWhere('id', $partnerId);
        $name = $partner ? $partner['name'] : 'Client #' . $partnerId;
        $newOrder = [
            'id' => $this->orderIdCounter++,
            'name' => 'SO-MOCK-' . ($this->orderIdCounter - 1),
            'partner_id' => [$partnerId, $name],
            'state' => 'sale',
            'date_order' => now()->format('Y-m-d H:i:s'),
            'amount_total' => 0,
            'order_line' => [],
        ];
        $total = 0;
        foreach ($orderLines as $line) {
            $productId = (int) ($line['product_id'] ?? 0);
            $qty = (float) ($line['product_uom_qty'] ?? 1);
            $product = collect($this->products)->firstWhere('id', $productId);
            $price = $product ? (float) ($product['list_price'] ?? 0) : 0;
            $lineTotal = $price * $qty;
            $total += $lineTotal;
            $newOrder['order_line'][] = [
                'product_id' => $productId,
                'name' => $product['name'] ?? 'Produit',
                'product_uom_qty' => $qty,
                'price_unit' => $price,
                'price_subtotal' => $lineTotal,
            ];
        }
        $newOrder['amount_total'] = round($total, 2);
        $this->orders[] = $newOrder;
        return ['success' => true, 'order' => $newOrder];
    }

    private function buildPartners(): array
    {
        return [
            ['id' => 1, 'name' => 'Agri-Distribution SARL', 'email' => 'contact@agri-distribution.fr', 'street' => '12 rue des Champs', 'city' => 'Lyon', 'zip' => '69001', 'country_id' => [1, 'France'], 'phone' => '+33 4 78 12 34 56', 'is_company' => true],
            ['id' => 2, 'name' => 'Boulangerie Martin', 'email' => 'commandes@boulangerie-martin.fr', 'street' => '5 place du Marché', 'city' => 'Villeurbanne', 'zip' => '69100', 'country_id' => [1, 'France'], 'phone' => '+33 4 72 98 76 54', 'is_company' => true],
            ['id' => 3, 'name' => 'Restaurant Le Gourmet', 'email' => 'achats@legourmet.fr', 'street' => '22 avenue Jean Jaurès', 'city' => 'Lyon', 'zip' => '69007', 'country_id' => [1, 'France'], 'phone' => '+33 4 37 65 43 21', 'is_company' => true],
            ['id' => 4, 'name' => 'Épicerie du Centre', 'email' => 'epicerie.centre@orange.fr', 'street' => '8 rue de la République', 'city' => 'Caluire', 'zip' => '69300', 'country_id' => [1, 'France'], 'phone' => '+33 4 78 23 45 67', 'is_company' => true],
            ['id' => 5, 'name' => 'Super Marché Pro', 'email' => 'pro@supermarchepro.com', 'street' => 'Zone Industrielle Nord', 'city' => 'Vénissieux', 'zip' => '69200', 'country_id' => [1, 'France'], 'phone' => '+33 4 72 11 22 33', 'is_company' => true],
            ['id' => 6, 'name' => 'Café des Arts', 'email' => 'cafe.arts@gmail.com', 'street' => '15 quai Rambaud', 'city' => 'Lyon', 'zip' => '69002', 'country_id' => [1, 'France'], 'phone' => '+33 4 78 98 76 54', 'is_company' => false],
            ['id' => 7, 'name' => 'Traiteur Saveurs', 'email' => 'contact@traiteursaveurs.fr', 'street' => '3 allée des Tilleuls', 'city' => 'Bron', 'zip' => '69500', 'country_id' => [1, 'France'], 'phone' => '+33 4 72 34 56 78', 'is_company' => true],
            ['id' => 8, 'name' => 'Hôtel Rhône & Saône', 'email' => 'reception@hotel-rhone-saone.fr', 'street' => '50 cours Lafayette', 'city' => 'Lyon', 'zip' => '69003', 'country_id' => [1, 'France'], 'phone' => '+33 4 78 00 11 22', 'is_company' => true],
        ];
    }

    private function buildProducts(): array
    {
        return [
            ['id' => 1, 'name' => 'Farine T55 25 kg', 'default_code' => 'FAR-T55-25', 'list_price' => 28.90, 'uom_id' => [1, 'kg'], 'type' => 'consu'],
            ['id' => 2, 'name' => 'Huile de tournesol 5 L', 'default_code' => 'HUI-TOUR-5L', 'list_price' => 12.50, 'uom_id' => [2, 'L'], 'type' => 'consu'],
            ['id' => 3, 'name' => 'Café moulu 1 kg', 'default_code' => 'CAF-MOU-1', 'list_price' => 18.00, 'uom_id' => [1, 'kg'], 'type' => 'consu'],
            ['id' => 4, 'name' => 'Sucre blanc 5 kg', 'default_code' => 'SUG-BLA-5', 'list_price' => 8.90, 'uom_id' => [1, 'kg'], 'type' => 'consu'],
            ['id' => 5, 'name' => 'Lait UHT 1 L x 6', 'default_code' => 'LAI-UHT-6', 'list_price' => 4.20, 'uom_id' => [3, 'Unité(s)'], 'type' => 'consu'],
            ['id' => 6, 'name' => 'Beurre doux 250 g x 10', 'default_code' => 'BEU-DOU-10', 'list_price' => 22.00, 'uom_id' => [3, 'Unité(s)'], 'type' => 'consu'],
            ['id' => 7, 'name' => 'Pâtes spaghetti 1 kg', 'default_code' => 'PAT-SPA-1', 'list_price' => 2.95, 'uom_id' => [1, 'kg'], 'type' => 'consu'],
            ['id' => 8, 'name' => 'Sauce tomate 400 g x 12', 'default_code' => 'SAU-TOM-12', 'list_price' => 15.60, 'uom_id' => [3, 'Unité(s)'], 'type' => 'consu'],
            ['id' => 9, 'name' => 'Chocolat pâtissier 1 kg', 'default_code' => 'CHO-PAT-1', 'list_price' => 24.50, 'uom_id' => [1, 'kg'], 'type' => 'consu'],
            ['id' => 10, 'name' => 'Thé vert 100 sachets', 'default_code' => 'THE-VER-100', 'list_price' => 14.90, 'uom_id' => [3, 'Unité(s)'], 'type' => 'consu'],
            ['id' => 11, 'name' => 'Jus d\'orange 1 L x 12', 'default_code' => 'JUS-ORA-12', 'list_price' => 18.00, 'uom_id' => [3, 'Unité(s)'], 'type' => 'consu'],
            ['id' => 12, 'name' => 'Eau minérale 1,5 L x 6', 'default_code' => 'EAU-MIN-6', 'list_price' => 3.60, 'uom_id' => [3, 'Unité(s)'], 'type' => 'consu'],
        ];
    }

    private function buildOrders(): array
    {
        return [
            ['id' => 1, 'name' => 'SO001', 'partner_id' => [1, 'Agri-Distribution SARL'], 'state' => 'sale', 'date_order' => now()->subDays(5)->format('Y-m-d H:i:s'), 'amount_total' => 1247.80, 'order_line' => []],
            ['id' => 2, 'name' => 'SO002', 'partner_id' => [2, 'Boulangerie Martin'], 'state' => 'sale', 'date_order' => now()->subDays(3)->format('Y-m-d H:i:s'), 'amount_total' => 456.20, 'order_line' => []],
            ['id' => 3, 'name' => 'SO003', 'partner_id' => [3, 'Restaurant Le Gourmet'], 'state' => 'sale', 'date_order' => now()->subDay()->format('Y-m-d H:i:s'), 'amount_total' => 892.50, 'order_line' => []],
            ['id' => 4, 'name' => 'SO004', 'partner_id' => [4, 'Épicerie du Centre'], 'state' => 'draft', 'date_order' => now()->format('Y-m-d H:i:s'), 'amount_total' => 178.40, 'order_line' => []],
        ];
    }
}
