import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { formatCurrency, apiFetch } from '@/lib/format';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then(setCategories);
    loadProducts();
  }, []);

  function loadProducts() {
    fetch('/api/products').then((r) => r.json()).then(setProducts);
  }

  function openModal(product) {
    if (product) {
      setEditing(product);
      setForm({ ...product, price: String(product.price), stock: String(product.stock), min_stock: String(product.min_stock), cost_price: product.cost_price ? String(product.cost_price) : '' });
    } else {
      setEditing(null);
      setForm({ name: '', sku: '', price: '', stock: '0', min_stock: '0', category_id: '', cost_price: '', barcode: '', image_url: '' });
    }
    setModalOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    const url = editing ? `/api/products/${editing.id}` : '/api/products';
    const method = editing ? 'PUT' : 'POST';
    await apiFetch(url, { method, body: JSON.stringify(form) });
    setModalOpen(false);
    loadProducts();
  }

  async function remove(id) {
    if (!confirm('Hapus produk?')) return;
    await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
    loadProducts();
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppShell>
      <Head title="Produk" />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Produk</h2>
          <button onClick={() => openModal()} className="bg-[#1D6DE5] hover:bg-[#1557BB] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <Plus size={16} /> Tambah Produk
          </button>
        </div>
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Cari produk..." className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D6DE5]" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Nama</th>
                <th className="text-left px-4 py-3 font-medium">SKU</th>
                <th className="text-left px-4 py-3 font-medium">Kategori</th>
                <th className="text-right px-4 py-3 font-medium">Harga</th>
                <th className="text-right px-4 py-3 font-medium">Stok</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-700">{p.name}</td>
                  <td className="px-4 py-3 text-gray-500">{p.sku || '-'}</td>
                  <td className="px-4 py-3 text-gray-500">{p.category?.name || '-'}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatCurrency(Number(p.price))}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`${p.stock <= p.min_stock ? 'text-[#D97706] font-bold' : 'text-gray-700'}`}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openModal(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={14} /></button>
                      <button onClick={() => remove(p.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Tidak ada produk</p>}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-5 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit Produk' : 'Tambah Produk'}</h3>
            <form onSubmit={save} className="space-y-3">
              <input type="text" placeholder="Nama Produk" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input type="text" placeholder="SKU" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.sku || ''} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.category_id || ''} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">Pilih Kategori</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="number" placeholder="Harga Jual" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.price || ''} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              <input type="number" placeholder="Harga Modal (opsional)" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.cost_price || ''} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} />
              <div className="flex gap-2">
                <input type="number" placeholder="Stok" className="w-1/2 border border-gray-300 rounded-lg px-3 py-2" value={form.stock || ''} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                <input type="number" placeholder="Stok Minimum" className="w-1/2 border border-gray-300 rounded-lg px-3 py-2" value={form.min_stock || ''} onChange={(e) => setForm({ ...form, min_stock: e.target.value })} required />
              </div>
              <input type="text" placeholder="Barcode (opsional)" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.barcode || ''} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 rounded-lg">Batal</button>
                <button type="submit" className="flex-1 bg-[#1D6DE5] hover:bg-[#1557BB] text-white font-medium py-2 rounded-lg">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
