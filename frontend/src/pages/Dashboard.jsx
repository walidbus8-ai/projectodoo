import { useEffect, useState } from 'react';
import { TrendingUp, Users, Loader2 } from 'lucide-react';
import { getOrders, getPartners } from '../lib/api';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getOrders(), getPartners()])
      .then(([o, p]) => {
        setOrders(o || []);
        setPartners(p || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalSales = orders.reduce((sum, o) => sum + (parseFloat(o.amount_total) || 0), 0);
  const activePartners = [...new Set(orders.map((o) => (o.partner_id && o.partner_id[0]) || 0).filter(Boolean))].length;
  const clientCount = Array.isArray(partners) ? partners.length : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Tableau de bord</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-100">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Ventes totales</p>
              <p className="text-2xl font-semibold text-slate-800">
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(totalSales)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-100">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Clients actifs</p>
              <p className="text-2xl font-semibold text-slate-800">
                {clientCount} <span className="text-sm font-normal text-slate-500">(dont {activePartners} avec commandes)</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 bg-white rounded-xl border border-slate-200 overflow-hidden">
        <h2 className="px-4 py-3 text-sm font-semibold text-slate-700 border-b border-slate-200">Dernières commandes</h2>
        <div className="divide-y divide-slate-100">
          {(orders || []).slice(0, 5).map((order) => (
            <div key={order.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-slate-800">{order.name}</span>
              <span className="text-slate-500 text-sm">
                {Array.isArray(order.partner_id) ? order.partner_id[1] : order.partner_id}
              </span>
              <span className="text-emerald-600 font-medium">
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(order.amount_total || 0)}
              </span>
            </div>
          ))}
          {(!orders || orders.length === 0) && (
            <p className="px-4 py-6 text-sm text-slate-500 text-center">Aucune commande.</p>
          )}
        </div>
      </div>
    </div>
  );
}
