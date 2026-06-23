import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { apiFetch } from '@/lib/format';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');

  useEffect(() => { loadCategories(); }, []);

  function loadCategories() {
    fetch('/api/categories').then((r) => r.json()).then(setCategories);
  }

  function openModal(category) {
    if (category) { setEditing(category); setName(category.name); }
    else { setEditing(null); setName(''); }
    setModalOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    const url = editing ? `/api/categories/${editing.id}` : '/api/categories';
    const method = editing ? 'PUT' : 'POST';
    await apiFetch(url, { method, body: JSON.stringify({ name }) });
    setModalOpen(false);
    loadCategories();
  }

  async function remove(id) {
    if (!confirm('Hapus kategori?')) return;
    await apiFetch(`/api/categories/${id}`, { method: 'DELETE' });
    loadCategories();
  }

  return (
    <AppShell>
      <Head title="Kategori" />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Kategori</h2>
          <button onClick={() => openModal()} className="bg-[#1D6DE5] hover:bg-[#1557BB] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <Plus size={16} /> Tambah Kategori
          </button>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-700">{c.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openModal(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={14} /></button>
                      <button onClick={() => remove(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Tidak ada kategori</p>}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
            <form onSubmit={save} className="space-y-3">
              <input type="text" placeholder="Nama Kategori" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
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
