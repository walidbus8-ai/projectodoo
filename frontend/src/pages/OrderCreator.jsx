import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, CheckCircle } from 'lucide-react';
import { getPartners, getProducts, createOrder } from '../lib/api';

export default function OrderCreator() {
  const [partners, setPartners] = useState([]);
  const [products, setProducts] = useState([]);
  const [partnerId, setPartnerId] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [lines, setLines] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    getPartners().then(setPartners);
    getProducts().then(setProducts);
  }, []);

  const filteredProducts = productSearch
    ? (products || []).filter(
        (p) =>
          (p.name || '').toLowerCase().includes(productSearch.toLowerCase()) ||
          (p.default_code || '').toLowerCase().includes(productSearch.toLowerCase())
      )
    : products || [];

  const addLine = (product) => {
    const existing = lines.find((l) => l.product_id === product.id);
    if (existing) {
      setLines(lines.map((l) => (l.product_id === product.id ? { ...l, product_uom_qty: l.product_uom_qty + 1 } : l)));
    } else {
      setLines([...lines, { product_id: product.id, name: product.name, price_unit: product.list_price, product_uom_qty: 1 }]);
    }
    setProductSearch('');
  };

  const updateQty = (productId, qty) => {
    const n = parseFloat(qty);
    if (Number.isNaN(n) || n <= 0) {
      setLines(lines.filter((l) => l.product_id !== productId));
      return;
    }
    setLines(lines.map((l) => (l.product_id === productId ? { ...l, product_uom_qty: n } : l)));
  };

  const removeLine = (productId) => {
    setLines(lines.filter((l) => l.product_id !== productId));
  };

  const total = lines.reduce((s, l) => s + (l.price_unit || 0) * (l.product_uom_qty || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!partnerId || lines.length === 0) return;
    setSubmitting(true);
    setSuccess(null);
    try {
      await createOrder({
        partner_id: parseInt(partnerId, 10),
        order_line: lines.map((l) => ({ product_id: l.product_id, product_uom_qty: l.product_uom_qty })),
      });
      setSuccess(true);
      setLines([]);
      setPartnerId('');
    } catch (err) {
      setSuccess(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Nouvelle commande</h1>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Client</label>
          <select
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Choisir un client</option>
            {(partners || []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Ajouter des produits</label>
          <input
            type="text"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Rechercher un produit..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 mb-2"
          />
          {productSearch && (
            <ul className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-48 overflow-auto bg-white">
              {filteredProducts.slice(0, 10).map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => addLine(p)}
                    className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-slate-50"
                  >
                    <span>{p.name}</span>
                    <span className="text-emerald-600 font-medium">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(p.list_price)}
                    </span>
                    <Plus className="w-4 h-4 text-slate-400" />
                  </button>
                </li>
              ))}
              {productSearch && filteredProducts.length === 0 && (
                <li className="px-3 py-4 text-slate-500 text-sm">Aucun produit trouvé.</li>
              )}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <h3 className="px-4 py-3 text-sm font-semibold text-slate-700 border-b border-slate-200">Lignes de commande</h3>
            <ul className="divide-y divide-slate-100">
              {lines.map((l) => (
                <li key={l.product_id} className="px-4 py-3 flex flex-wrap items-center gap-3">
                  <span className="flex-1 min-w-0 font-medium text-slate-800">{l.name}</span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={l.product_uom_qty}
                    onChange={(e) => updateQty(l.product_id, e.target.value)}
                    className="w-20 px-2 py-1 border border-slate-300 rounded text-center"
                  />
                  <span className="text-slate-600">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format((l.price_unit || 0) * (l.product_uom_qty || 0))}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeLine(l.product_id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-4 py-3 border-t border-slate-200 flex justify-between items-center font-semibold text-slate-800">
              <span>Total</span>
              <span className="text-emerald-600">
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(total)}
              </span>
            </div>
          </div>
        )}

        {submitting && (
          <p className="flex items-center gap-2 text-emerald-600 font-medium">
            <Loader2 className="w-5 h-5 animate-spin" />
            Synchronisation avec Odoo...
          </p>
        )}

        {success === true && (
          <p className="flex items-center gap-2 text-emerald-600 font-medium">
            <CheckCircle className="w-5 h-5" />
            Commande enregistrée avec succès.
          </p>
        )}
        {success === false && (
          <p className="text-red-600">Erreur lors de l&apos;enregistrement de la commande.</p>
        )}

        <button
          type="submit"
          disabled={!partnerId || lines.length === 0 || submitting}
          className="px-4 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50"
        >
          Valider la commande
        </button>
      </form>
    </div>
  );
}
