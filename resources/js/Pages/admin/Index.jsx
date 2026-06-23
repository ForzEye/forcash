import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { formatCurrency } from '@/lib/format';
import { TrendingUp, ShoppingBag, AlertTriangle, Clock, CheckCircle, Trophy } from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState('');

  function load() {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
        setLastUpdate(new Date().toLocaleTimeString('id-ID'));
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <AppShell><Head title="Dashboard" /><div className="p-6">Memuat...</div></AppShell>;

  return (
    <AppShell>
      <Head title="Dashboard" />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
          <span className="text-xs text-gray-400">Diperbarui: {lastUpdate}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Penjualan Hari Ini" value={formatCurrency(data?.today?.total || 0)} icon={<TrendingUp size={20} />} />
          <StatCard title="Penjualan Minggu Ini" value={formatCurrency(data?.week?.total || 0)} icon={<ShoppingBag size={20} />} />
          <StatCard title="Transaksi Berhasil" value={String(data?.successCount || 0)} icon={<CheckCircle size={20} />} color="green" />
          <StatCard title="Transaksi Pending" value={String(data?.pendingCount || 0)} icon={<Clock size={20} />} color="orange" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-700 mb-4">Tren Penjualan 7 Hari Terakhir</h3>
            <div className="flex items-end gap-2 h-48">
              {(data?.daily || []).map((d) => {
                const max = Math.max(...(data?.daily || []).map((x) => x.total), 1);
                const h = (d.total / max) * 100;
                return (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full bg-[#EBF3FF] rounded-t relative" style={{ height: `${Math.max(h, 4)}%` }}>
                      <div className="absolute bottom-0 w-full bg-[#1D6DE5] rounded-t" style={{ height: '100%' }} />
                    </div>
                    <span className="text-[10px] text-gray-500">{d.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={18} className="text-[#D97706]" />
                <h3 className="font-semibold text-gray-700">Stok Rendah</h3>
              </div>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {(data?.lowStock || []).length === 0 && (
                  <p className="text-sm text-gray-400">Semua stok aman</p>
                )}
                {(data?.lowStock || []).map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.category?.name || 'Tanpa Kategori'}</p>
                    </div>
                    <span className="text-sm font-bold text-[#D97706]">{p.stock} / {p.min_stock}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy size={18} className="text-[#D97706]" />
                <h3 className="font-semibold text-gray-700">Produk Favorit (Minggu Ini)</h3>
              </div>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {(data?.topProducts || []).length === 0 && (
                  <p className="text-sm text-gray-400">Belum ada penjualan minggu ini</p>
                )}
                {(data?.topProducts || []).map((p, idx) => {
                  const maxRev = Math.max(...(data?.topProducts || []).map((x) => x.revenue), 1);
                  const barPct = (p.revenue / maxRev) * 100;
                  return (
                    <div key={idx} className="relative">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                            idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                            idx === 1 ? 'bg-gray-100 text-gray-600' :
                            idx === 2 ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-50 text-gray-400'
                          }`}>{idx + 1}</span>
                          <div>
                            <p className="text-sm font-medium text-gray-700">{p.product_name}</p>
                            <p className="text-xs text-gray-500">{p.quantity} terjual · {p.transactions}x transaksi</p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#1D6DE5]">{formatCurrency(p.revenue)}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 ml-7">
                        <div className="bg-[#1D6DE5] h-1.5 rounded-full" style={{ width: `${barPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ title, value, icon, color = 'blue' }) {
  const colors = {
    blue: 'bg-[#EBF3FF] text-[#1D6DE5]',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`p-2 rounded-lg ${colors[color] || colors.blue}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
