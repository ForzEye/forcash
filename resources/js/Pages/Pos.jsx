import { useEffect, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { formatCurrency, apiFetch } from '@/lib/format';
import { Search, Minus, Plus, Trash2, CreditCard, Banknote, QrCode, X } from 'lucide-react';

export default function PosPage() {
  const { auth } = usePage().props;
  const userId = auth?.user?.id;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashReceived, setCashReceived] = useState('');
  const [discount, setDiscount] = useState('');
  const [tax, setTax] = useState('');
  const [settings, setSettings] = useState({});
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then(setCategories);
    fetch('/api/settings').then((r) => r.json()).then((d) => setSettings(d || {}));
    loadProducts();
  }, []);

  function loadProducts(catId, q) {
    let url = '/api/products?';
    if (catId) url += `categoryId=${catId}&`;
    if (q) url += `search=${encodeURIComponent(q)}&`;
    fetch(url).then((r) => r.json()).then((data) => setProducts(data));
  }

  useEffect(() => {
    loadProducts(activeCategory, search);
  }, [activeCategory, search]);

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(productId, delta) {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function removeFromCart(productId) {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }

  const subtotal = cart.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0);
  const discAmount = Number(discount) || 0;
  const taxAmount = Number(tax) || 0;
  const total = Math.max(0, subtotal - discAmount + taxAmount);
  const change = Math.max(0, Number(cashReceived || 0) - total);

  async function processPayment() {
    if (processing || !userId) return;
    setProcessing(true);
    try {
      const res = await apiFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          user_id: userId,
          payment_method: paymentMethod,
          status: 'success',
          subtotal,
          discount: discAmount,
          tax: taxAmount,
          total,
          cash_received: paymentMethod === 'cash' ? Number(cashReceived) : null,
          change_amount: paymentMethod === 'cash' ? change : null,
          items: cart.map((i) => ({
            product_id: i.product.id,
            product_name: i.product.name,
            unit_price: i.product.price,
            quantity: i.quantity,
            subtotal: Number(i.product.price) * i.quantity,
          })),
        }),
      });
      const text = await res.text();
      let txn = {};
      try { txn = JSON.parse(text); } catch { /* not JSON */ }
      if (!res.ok || !txn?.id) {
        console.error('Transaction failed:', res.status, text);
        const msg = txn?.message || txn?.error || `Gagal memproses pembayaran (status ${res.status}). Cek console.`;
        alert(msg);
        setProcessing(false);
        return;
      }
      router.visit(`/receipt/${txn.id}`);
    } catch (err) {
      console.error(err);
      alert('Terjadi error jaringan: ' + err.message);
      setProcessing(false);
    }
  }

  return (
    <AppShell>
      <Head title="Kasir (POS)" />
      <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-2rem)]">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Cari produk..." className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D6DE5]" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            <button onClick={() => setActiveCategory(null)} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${activeCategory === null ? 'bg-[#1D6DE5] text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>Semua</button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => setActiveCategory(c.id)} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${activeCategory === c.id ? 'bg-[#1D6DE5] text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>{c.name}</button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 content-start">
            {products.map((p) => (
              <button key={p.id} onClick={() => addToCart(p)} className="bg-white border border-gray-200 rounded-xl p-3 text-left hover:border-[#1D6DE5] hover:shadow-sm transition-all">
                <div className="w-full h-24 bg-gray-100 rounded-lg mb-2 flex items-center justify-center text-gray-400 text-xs">
                  {p.image_url ? 'IMG' : 'No Image'}
                </div>
                <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                <p className="text-sm font-bold text-[#1D6DE5]">{formatCurrency(Number(p.price))}</p>
                <p className="text-xs text-gray-400">Stok: {p.stock}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="w-full lg:w-96 bg-white border border-gray-200 rounded-xl flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">Keranjang ({cart.reduce((s, i) => s + i.quantity, 0)})</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {cart.length === 0 && <p className="text-sm text-gray-400 text-center py-8">Belum ada item</p>}
            {cart.map((item) => (
              <div key={item.product.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">{item.product.name}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(Number(item.product.price))}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.product.id, -1)} className="p-1 hover:bg-gray-200 rounded"><Minus size={14} /></button>
                  <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.product.id, 1)} className="p-1 hover:bg-gray-200 rounded"><Plus size={14} /></button>
                </div>
                <button onClick={() => removeFromCart(item.product.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-200 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex gap-2">
              <input type="number" placeholder="Diskon" className="w-1/2 border border-gray-300 rounded-lg px-2 py-1 text-sm" value={discount} onChange={(e) => setDiscount(e.target.value)} />
              <input type="number" placeholder="Pajak" className="w-1/2 border border-gray-300 rounded-lg px-2 py-1 text-sm" value={tax} onChange={(e) => setTax(e.target.value)} />
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-[#1D6DE5]">{formatCurrency(total)}</span>
            </div>
            <button onClick={() => setShowPayment(true)} disabled={cart.length === 0} className="w-full bg-[#1D6DE5] hover:bg-[#1557BB] disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2">
              <CreditCard size={18} /> Bayar
            </button>
          </div>
        </div>
      </div>

      {showPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Pembayaran</h3>
              <button onClick={() => setShowPayment(false)}><X size={20} /></button>
            </div>
            <div className="flex gap-2 mb-4">
              <button onClick={() => setPaymentMethod('cash')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${paymentMethod === 'cash' ? 'bg-[#EBF3FF] text-[#1D6DE5] border border-[#1D6DE5]' : 'bg-gray-100 text-gray-600'}`}>
                <Banknote size={16} /> Tunai
              </button>
              <button onClick={() => setPaymentMethod('qris')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${paymentMethod === 'qris' ? 'bg-[#EBF3FF] text-[#1D6DE5] border border-[#1D6DE5]' : 'bg-gray-100 text-gray-600'}`}>
                <QrCode size={16} /> QRIS
              </button>
            </div>

            {paymentMethod === 'cash' ? (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Uang Diterima</label>
                  <input type="number" className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1D6DE5]" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} autoFocus />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total</span>
                  <span className="font-medium">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Kembalian</span>
                  <span className="font-bold text-green-600">{formatCurrency(change)}</span>
                </div>
                <button onClick={processPayment} disabled={Number(cashReceived) < total} className="w-full bg-[#1D6DE5] hover:bg-[#1557BB] disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
                  Proses Pembayaran
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <div className="bg-white w-64 h-64 mx-auto rounded-xl flex items-center justify-center border border-gray-200 overflow-hidden">
                  {settings.qris_image_url ? (
                    <img src={settings.qris_image_url} alt="QRIS" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center p-4">
                      <QrCode size={60} className="text-gray-400 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">QR belum diatur. Upload di Pengaturan.</p>
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-500">Scan QR dengan aplikasi dompet digital</p>
                <p className="text-lg font-bold text-[#1D6DE5]">{formatCurrency(total)}</p>
                <button onClick={processPayment} disabled={processing} className="w-full bg-[#1D6DE5] hover:bg-[#1557BB] disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-lg transition-colors">
                  {processing ? 'Memproses...' : 'Konfirmasi Pembayaran'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
