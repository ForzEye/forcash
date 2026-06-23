import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { apiFetch } from '@/lib/format';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'cashier' });

  useEffect(() => { loadUsers(); }, []);

  function loadUsers() {
    fetch('/api/users').then((r) => r.json()).then(setUsers);
  }

  function openModal(user) {
    if (user) {
      setEditing(user);
      setForm({ name: user.name, email: user.email, password: '', role: user.role });
    } else {
      setEditing(null);
      setForm({ name: '', email: '', password: '', role: 'cashier' });
    }
    setModalOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    const url = editing ? `/api/users/${editing.id}` : '/api/users';
    const method = editing ? 'PUT' : 'POST';
    const body = { name: form.name, email: form.email, role: form.role };
    if (form.password) body.password = form.password;
    await apiFetch(url, { method, body: JSON.stringify(body) });
    setModalOpen(false);
    loadUsers();
  }

  async function remove(id) {
    if (!confirm('Hapus pengguna?')) return;
    await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
    loadUsers();
  }

  return (
    <AppShell>
      <Head title="Pengguna" />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Pengguna</h2>
          <button onClick={() => openModal()} className="bg-[#1D6DE5] hover:bg-[#1557BB] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <Plus size={16} /> Tambah Pengguna
          </button>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Nama</th>
                <th className="text-left px-4 py-3 font-medium">Email</th>
                <th className="text-left px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-700">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${u.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openModal(u)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={14} /></button>
                      <button onClick={() => remove(u.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Tidak ada pengguna</p>}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit Pengguna' : 'Tambah Pengguna'}</h3>
            <form onSubmit={save} className="space-y-3">
              <input type="text" placeholder="Nama" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input type="email" placeholder="Email" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <input type="password" placeholder={editing ? 'Password baru (opsional)' : 'Password'} className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} {...(!editing ? { required: true } : {})} />
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="cashier">Kasir</option>
                <option value="admin">Admin</option>
              </select>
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
