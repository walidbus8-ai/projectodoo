import { useState, useEffect } from 'react';
import { Search, Package, Users } from 'lucide-react';
import { getProducts, getPartners } from '../lib/api';

const tabs = [
  { id: 'products', label: 'Produits', icon: Package },
  { id: 'partners', label: 'Clients', icon: Users },
];

export default function Catalog() {
  const [activeTab, setActiveTab] = useState('products');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    if (activeTab === 'products') {
      getProducts(search).then(setProducts).finally(() => setLoading(false));
    } else {
      getPartners(search).then(setPartners).finally(() => setLoading(false));
    }
  }, [activeTab, search]);

  const list = activeTab === 'products' ? products : partners;

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Catalogue</h1>
      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              activeTab === id ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={activeTab === 'products' ? 'Rechercher un produit...' : 'Rechercher un client...'}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Chargement...</div>
        ) : activeTab === 'products' ? (
          <ul className="divide-y divide-slate-100">
            {(list || []).map((p) => (
              <li key={p.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-slate-800">{p.name}</span>
                  {p.default_code && (
                    <span className="ml-2 text-xs text-slate-500">({p.default_code})</span>
                  )}
                </div>
                <span className="text-emerald-600 font-medium">
                  {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(p.list_price || 0)}
                </span>
              </li>
            ))}
            {(!list || list.length === 0) && (
              <li className="px-4 py-6 text-slate-500 text-center">Aucun produit.</li>
            )}
          </ul>
        ) : (
          <ul className="divide-y divide-slate-100">
            {(list || []).map((p) => (
              <li key={p.id} className="px-4 py-3">
                <p className="font-medium text-slate-800">{p.name}</p>
                {p.email && <p className="text-sm text-slate-500">{p.email}</p>}
                {p.phone && <p className="text-sm text-slate-500">{p.phone}</p>}
              </li>
            ))}
            {(!list || list.length === 0) && (
              <li className="px-4 py-6 text-slate-500 text-center">Aucun client.</li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
