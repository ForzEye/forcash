import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { apiFetch } from '@/lib/format';
import { Save, Image as ImageIcon } from 'lucide-react';

const DEFAULTS = {
  store_name: 'ForCash',
  store_tagline: 'Struk Transaksi',
  logo_url: '',
  qris_image_url: '',
  address: '',
  phone: '',
  footer_text: 'Terima kasih telah berbelanja',
  show_logo: 'true',
  show_address: 'true',
  show_phone: 'true',
  show_cashier: 'true',
  show_payment_method: 'true',
  auto_print: 'true',
  receipt_width_mm: '58',
  font_size_px: '12',
  extra_note: '',
};

export default function SettingsPage() {
  const [form, setForm] = useState(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const [qrisPreview, setQrisPreview] = useState('');

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((data) => {
      const merged = { ...DEFAULTS, ...data };
      // Convert booleans-as-strings from DB (1/0) to true/false strings for UI
      ['show_logo','show_address','show_phone','show_cashier','show_payment_method','auto_print'].forEach((k) => {
        if (merged[k] === '1') merged[k] = 'true';
        if (merged[k] === '0') merged[k] = 'false';
      });
      setForm(merged);
      setLogoPreview(merged.logo_url || '');
      setQrisPreview(merged.qris_image_url || '');
    });
  }, []);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleImageUpload(key, setPreview) {
    return async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch('/api/settings/upload', { method: 'POST', body: fd });
      if (res.ok) {
        const { url } = await res.json();
        update(key, url);
        setPreview(url);
      } else {
        alert('Gagal upload gambar');
      }
    };
  }

  async function save() {
    setSaving(true);
    setSavedMsg('');
    const res = await apiFetch('/api/settings', { method: 'POST', body: JSON.stringify(form) });
    setSaving(false);
    if (res.ok) {
      setSavedMsg('Pengaturan berhasil disimpan!');
      setTimeout(() => setSavedMsg(''), 3000);
    } else {
      setSavedMsg('Gagal menyimpan pengaturan.');
    }
  }

  return (
    <AppShell>
      <Head title="Pengaturan" />
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Pengaturan Toko & Struk</h1>
          {savedMsg && (<span className="text-sm text-green-600 font-medium">{savedMsg}</span>)}
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="font-semibold text-lg mb-4">Identitas Toko</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nama Toko</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.store_name} onChange={(e) => update('store_name', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tagline / Subjudul</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.store_tagline} onChange={(e) => update('store_tagline', e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Alamat</label>
                <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2" rows={2} value={form.address} onChange={(e) => update('address', e.target.value)} placeholder="Jl. Contoh No. 123, Kota" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">No. Telepon</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="0812-3456-7890" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Catatan Tambahan</label>
                <input className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.extra_note} onChange={(e) => update('extra_note', e.target.value)} placeholder="Misal: Email/Sosmed/NPWP" />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="font-semibold text-lg mb-4">Logo Toko</h2>
            <div className="flex items-start gap-4">
              <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden">
                {logoPreview ? <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" /> : <ImageIcon className="text-gray-400" size={40} />}
              </div>
              <div className="flex-1">
                <input type="file" accept="image/*" onChange={handleImageUpload('logo_url', setLogoPreview)} className="block w-full text-sm text-gray-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                <p className="text-xs text-gray-500 mt-2">Format PNG/JPG. Untuk kertas thermal, gunakan logo hitam-putih dengan ukuran kecil (max 200x200px) agar cepat dicetak.</p>
                {logoPreview && (
                  <button onClick={() => { update('logo_url', ''); setLogoPreview(''); }} className="mt-2 text-sm text-red-600 hover:underline">Hapus logo</button>
                )}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="font-semibold text-lg mb-4">QR Code Pembayaran QRIS</h2>
            <div className="flex items-start gap-4">
              <div className="w-40 h-40 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden">
                {qrisPreview ? <img src={qrisPreview} alt="QRIS" className="w-full h-full object-contain" /> : <ImageIcon className="text-gray-400" size={40} />}
              </div>
              <div className="flex-1">
                <input type="file" accept="image/*" onChange={handleImageUpload('qris_image_url', setQrisPreview)} className="block w-full text-sm text-gray-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                <p className="text-xs text-gray-500 mt-2">Upload QR code statis dari merchant QRIS Anda. Gambar ini akan ditampilkan di halaman pembayaran saat pelanggan memilih QRIS.</p>
                {qrisPreview && (
                  <button onClick={() => { update('qris_image_url', ''); setQrisPreview(''); }} className="mt-2 text-sm text-red-600 hover:underline">Hapus QR</button>
                )}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="font-semibold text-lg mb-4">Footer Struk</h2>
            <label className="block text-sm font-medium mb-1">Pesan Penutup</label>
            <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2" rows={2} value={form.footer_text} onChange={(e) => update('footer_text', e.target.value)} placeholder="Terima kasih telah berbelanja" />
          </section>

          <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="font-semibold text-lg mb-4">Tampilan Struk</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'show_logo', label: 'Tampilkan logo' },
                { key: 'show_address', label: 'Tampilkan alamat' },
                { key: 'show_phone', label: 'Tampilkan no. telp' },
                { key: 'show_cashier', label: 'Tampilkan nama kasir' },
                { key: 'show_payment_method', label: 'Tampilkan metode bayar' },
                { key: 'auto_print', label: 'Cetak otomatis setelah transaksi' },
              ].map((opt) => (
                <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form[opt.key] === 'true'} onChange={(e) => update(opt.key, e.target.checked ? 'true' : 'false')} className="w-4 h-4" />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-1">Lebar Kertas (mm)</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.receipt_width_mm} onChange={(e) => update('receipt_width_mm', e.target.value)}>
                  <option value="58">58 mm</option>
                  <option value="80">80 mm</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Ukuran Font (px)</label>
                <input type="number" min="8" max="20" className="w-full border border-gray-300 rounded-lg px-3 py-2" value={form.font_size_px} onChange={(e) => update('font_size_px', e.target.value)} />
              </div>
            </div>
          </section>

          <button onClick={save} disabled={saving} className="w-full bg-[#1D6DE5] hover:bg-[#1557BB] disabled:opacity-50 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2">
            <Save size={18} />
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
