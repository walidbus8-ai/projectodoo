# Application Distribution PME (Laravel 11 + React 18)

Application Web/Mobile pour une PME de distribution, conçue pour une future intégration à l'ERP Odoo via XML-RPC. Phase actuelle : **développement avec données simulées (Mock)**.

## Structure

- **`/api`** — Backend Laravel 11 (API JSON)
- **`/frontend`** — Frontend React 18 + Vite + Tailwind CSS

## Backend (Laravel 11)

### Service Pattern (Odoo)

- **`App\Interfaces\OdooServiceInterface`** — Contrat pour les opérations Odoo
- **`App\Services\MockOdooService`** — Implémentation actuelle avec données fictives
- **`App\Services\RealOdooService`** — Classe vide pour la future logique XML-RPC (ripcord/xmlrpc)

Pour basculer vers Odoo réel : dans `AppServiceProvider`, remplacer le binding par `RealOdooService::class`.

### Endpoints API

| Méthode | URL | Description |
|--------|-----|-------------|
| POST | `/api/login` | Authentification simulée (database, username, password) |
| GET | `/api/partners` | Liste clients (res.partner), paramètre `?search=` |
| GET | `/api/products` | Liste produits (product.template), paramètre `?search=` |
| GET | `/api/orders` | Liste des commandes / devis |
| POST | `/api/orders` | Création d'une commande (partner_id, order_line[]) |

### Lancer l'API

```bash
cd api
cp .env.example .env   # si besoin
php artisan key:generate
php artisan serve
```

API disponible sur **http://localhost:8000**.

## Frontend (React 18)

- **Mobile-first**, design épuré avec Tailwind CSS
- Icônes : **Lucide React**
- Appels API : **Axios** vers le backend Laravel

### Pages

1. **Connexion** — Identifiants Odoo (simulés)
2. **Tableau de bord** — Ventes totales, clients actifs, dernières commandes
3. **Catalogue** — Produits et clients avec barre de recherche
4. **Nouvelle commande** — Sélection client, ajout de produits, quantités, soumission avec message « Synchronisation avec Odoo... »

### Lancer le frontend

```bash
cd frontend
npm install
cp .env.example .env   # optionnel : VITE_API_URL si l'API n'est pas sur localhost:8000
npm run dev
```

Ouvrir **http://localhost:5173** (ou l’URL affichée par Vite).

## Démo rapide

1. Démarrer l’API : `cd api && php artisan serve`
2. Démarrer le frontend : `cd frontend && npm run dev`
3. Se connecter avec n’importe quel utilisateur / mot de passe (ex. admin / admin)
4. Parcourir le tableau de bord, le catalogue et créer une commande

## Basculement vers Odoo réel

1. Implémenter les méthodes de `RealOdooService` avec XML-RPC (ripcord ou équivalent).
2. Dans `App\Providers\AppServiceProvider`, lier `OdooServiceInterface` à `RealOdooService::class`.
3. Adapter si besoin les réponses pour qu’elles correspondent au format attendu par le frontend (déjà aligné sur res.partner, product.template, sale.order).
