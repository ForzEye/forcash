import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { formatCurrency, formatDate } from '@/lib/format';
import { Printer, Share2, ShoppingCart } from 'lucide-react';

export default function ReceiptPage({ id }) {
  const [txn, setTxn] = useState(null);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    Promise.all([
      fetch(`/api/transactions/${id}`).then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ]).then(([t, s]) => {
      setTxn(t);
      setSettings(s || {});
    });
  }, [id]);

  useEffect(() => {
    if (txn && settings.auto_print !== 'false') {
      const timer = setTimeout(() => window.print(), 500);
      return () => clearTimeout(timer);
    }
  }, [txn, settings]);

  if (!txn) return <div className="p-8 text-center">Memuat struk...</div>;

  const storeName = settings.store_name || 'ForCash';
  const tagline = settings.store_tagline || 'Struk Transaksi';
  const logoUrl = settings.logo_url || '';
  const address = settings.address || '';
  const phone = settings.phone || '';
  const extraNote = settings.extra_note || '';
  const footerText = settings.footer_text || 'Terima kasih telah berbelanja';
  const showLogo = settings.show_logo !== 'false' && logoUrl;
  const showAddress = settings.show_address !== 'false' && address;
  const showPhone = settings.show_phone !== 'false' && phone;
  const showCashier = settings.show_cashier !== 'false';
  const showPayment = settings.show_payment_method !== 'false';
  const widthMm = settings.receipt_width_mm || '58';
  const fontPx = settings.font_size_px || '12';

  function shareWhatsApp() {
    const text = `Struk ${storeName}\nNo: ${txn.transaction_number}\nTotal: ${formatCurrency(Number(txn.total))}\n${footerText}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 print-root"
      style={{ '--receipt-width': `${widthMm}mm`, '--receipt-font': `${fontPx}px` }}>
      <Head title={`Struk ${txn.transaction_number}`} />
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
        <div className="p-6">
          <div className="receipt-print">
            <div className="text-center mb-4">
              {showLogo && <img src={logoUrl} alt="Logo" className="mx-auto mb-2 max-h-16 object-contain" />}
              <h2 className="text-lg font-bold">{storeName}</h2>
              {tagline && <p className="text-xs">{tagline}</p>}
              {showAddress && <p className="text-xs whitespace-pre-line">{address}</p>}
              {showPhone && <p className="text-xs">Telp: {phone}</p>}
              {extraNote && <p className="text-xs">{extraNote}</p>}
            </div>
            <div className="info">
              <p>No: {txn.transaction_number}</p>
              <p>Tgl: {formatDate(txn.created_at)}</p>
              {showCashier && <p>Kasir: {txn.user?.name || '-'}</p>}
              {showPayment && <p>Metode: {txn.payment_method === 'cash' ? 'Tunai' : 'QRIS'}</p>}
            </div>
            <div className="items">
              {txn.items.map((item) => (
                <div key={item.id} className="item">
                  <span className="name">{item.product_name} x{item.quantity}</span>
                  <span className="price">{formatCurrency(Number(item.subtotal))}</span>
                </div>
              ))}
            </div>
            <div className="totals">
              <div className="row"><span>Subtotal</span><span>{formatCurrency(Number(txn.subtotal))}</span></div>
              {Number(txn.discount) > 0 && <div className="row"><span>Diskon</span><span>-{formatCurrency(Number(txn.discount))}</span></div>}
              {Number(txn.tax) > 0 && <div className="row"><span>Pajak</span><span>+{formatCurrency(Number(txn.tax))}</span></div>}
              <div className="row total"><span>Total</span><span>{formatCurrency(Number(txn.total))}</span></div>
              {txn.payment_method === 'cash' && (
                <>
                  <div className="row"><span>Diterima</span><span>{formatCurrency(Number(txn.cash_received))}</span></div>
                  <div className="row"><span>Kembalian</span><span>{formatCurrency(Number(txn.change_amount))}</span></div>
                </>
              )}
            </div>
            <div className="footer">
              <p className="whitespace-pre-line">{footerText}</p>
            </div>
          </div>
        </div>
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex gap-2 no-print">
          <button onClick={() => window.print()} className="flex-1 bg-[#1D6DE5] hover:bg-[#1557BB] text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2">
            <Printer size={16} /> Cetak
          </button>
          <button onClick={shareWhatsApp} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2">
            <Share2 size={16} /> WhatsApp
          </button>
          <button onClick={() => router.visit('/pos')} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 rounded-lg flex items-center justify-center gap-2">
            <ShoppingCart size={16} /> Baru
          </button>
        </div>
      </div>
    </div>
  );
}
