import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { formatCurrency, formatDate } from '@/lib/format';
import { Download, Calendar, Package, Receipt, Printer } from 'lucide-react';

export default function ReportsPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [tab, setTab] = useState('transactions');
  const [data, setData] = useState({ transactions: [], summary: {}, productRevenue: [] });
  const [lastUpdate, setLastUpdate] = useState('');

  function setToday() {
    const today = new Date().toISOString().slice(0, 10);
    setFrom(today);
    setTo(today);
  }

  function loadReports() {
    let url = '/api/reports?';
    if (from) url += `from=${from}&`;
    if (to) url += `to=${to}&`;
    fetch(url).then((r) => r.json()).then((d) => {
      setData(d);
      setLastUpdate(new Date().toLocaleTimeString('id-ID'));
    });
  }

  useEffect(() => {
    loadReports();
    const interval = setInterval(loadReports, 30000);
    return () => clearInterval(interval);
  }, [from, to]);

  function printPDF() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const period = `${from ? new Date(from).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Awal'} s/d ${to ? new Date(to).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Akhir'}`;

    const txnRows = data.transactions.map((t, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${t.transaction_number}</td>
        <td>${formatDate(t.created_at)}</td>
        <td>${t.user?.name || '-'}</td>
        <td>${t.payment_method}</td>
        <td style="text-align:right">${formatCurrency(Number(t.total))}</td>
      </tr>
    `).join('');

    const prodRows = (data.productRevenue || []).map((p, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${p.product_name}</td>
        <td style="text-align:right">${p.quantity}</td>
        <td style="text-align:right">${p.transactions}</td>
        <td style="text-align:right">${formatCurrency(p.revenue)}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan Penjualan</title>
        <style>
          @page { margin: 20mm; size: A4; }
          body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; color: #333; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 16px; margin-bottom: 24px; }
          .header h1 { font-size: 20px; margin: 0; }
          .header p { margin: 4px 0; font-size: 11px; color: #666; }
          .summary { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 24px; }
          .summary-box { border: 1px solid #ccc; padding: 10px; text-align: center; }
          .summary-box .label { font-size: 10px; color: #666; margin-bottom: 4px; }
          .summary-box .value { font-size: 14px; font-weight: bold; }
          h2 { font-size: 14px; margin: 24px 0 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 11px; }
          th, td { border: 1px solid #ccc; padding: 6px 8px; }
          th { background: #f3f4f6; text-align: left; }
          tfoot td { background: #f9fafb; font-weight: bold; }
          .signature { display: flex; justify-content: flex-end; margin-top: 40px; }
          .signature-box { text-align: center; width: 200px; }
          .signature-box .line { border-bottom: 1px solid #333; padding-bottom: 4px; margin-bottom: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>LAPORAN PENJUALAN</h1>
          <p>ForCash POS System</p>
          <p>Periode: ${period}</p>
          <p>Dicetak: ${new Date().toLocaleString('id-ID')}</p>
        </div>

        <div class="summary">
          <div class="summary-box"><div class="label">Total Pendapatan</div><div class="value">${formatCurrency(data.summary?.totalRevenue || 0)}</div></div>
          <div class="summary-box"><div class="label">Transaksi</div><div class="value">${data.summary?.totalTransactions || 0}</div></div>
          <div class="summary-box"><div class="label">Item Terjual</div><div class="value">${data.summary?.totalItems || 0}</div></div>
          <div class="summary-box"><div class="label">Tunai</div><div class="value">${formatCurrency(data.summary?.cashRevenue || 0)}</div></div>
          <div class="summary-box"><div class="label">QRIS</div><div class="value">${formatCurrency(data.summary?.qrisRevenue || 0)}</div></div>
        </div>

        <h2>Daftar Transaksi</h2>
        <table>
          <thead><tr><th>No</th><th>No Transaksi</th><th>Tanggal</th><th>Kasir</th><th>Metode</th><th style="text-align:right">Total</th></tr></thead>
          <tbody>${txnRows || '<tr><td colspan="6" style="text-align:center;color:#999">Tidak ada transaksi</td></tr>'}</tbody>
          <tfoot><tr><td colspan="5" style="text-align:right">Total Pendapatan</td><td style="text-align:right">${formatCurrency(data.summary?.totalRevenue || 0)}</td></tr></tfoot>
        </table>

        <h2>Produk Terjual</h2>
        <table>
          <thead><tr><th>No</th><th>Produk</th><th style="text-align:right">Qty</th><th style="text-align:right">Transaksi</th><th style="text-align:right">Pendapatan</th></tr></thead>
          <tbody>${prodRows || '<tr><td colspan="5" style="text-align:center;color:#999">Belum ada produk terjual</td></tr>'}</tbody>
          <tfoot><tr><td colspan="2" style="text-align:right">Total</td><td style="text-align:right">${data.productRevenue?.reduce((s, p) => s + p.quantity, 0) || 0}</td><td></td><td style="text-align:right">${formatCurrency(data.productRevenue?.reduce((s, p) => s + p.revenue, 0) || 0)}</td></tr></tfoot>
        </table>

        <div class="signature">
          <div class="signature-box">
            <p style="margin-bottom:40px">Dicetak oleh,</p>
            <div class="line">_________________</div>
            <p style="font-size:10px;color:#666">Admin / Pemilik</p>
          </div>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  }

  function exportCSV() {
    let rows;
    let filename;
    if (tab === 'transactions') {
      rows = [
        ['No Transaksi', 'Tanggal', 'Kasir', 'Metode', 'Status', 'Total'],
        ...data.transactions.map((t) => [
          t.transaction_number,
          new Date(t.created_at).toISOString(),
          t.user?.name || '-',
          t.payment_method,
          t.status,
          Number(t.total),
        ]),
      ];
      filename = `transaksi-${from || 'all'}-${to || 'all'}.csv`;
    } else {
      rows = [
        ['Produk', 'Qty Terjual', 'Jml Transaksi', 'Pendapatan'],
        ...data.productRevenue.map((p) => [p.product_name, p.quantity, p.transactions, p.revenue]),
      ];
      filename = `produk-${from || 'all'}-${to || 'all'}.csv`;
    }
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <Head title="Laporan" />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Laporan Penjualan</h2>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">Diperbarui: {lastUpdate}</span>
            <button onClick={printPDF} className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
              <Printer size={16} /> Cetak Laporan
            </button>
            <button onClick={exportCSV} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 items-center bg-white p-3 rounded-xl border border-gray-200">
          <Calendar size={16} className="text-gray-400" />
          <input type="date" className="border border-gray-300 rounded-lg px-2 py-1 text-sm" value={from} onChange={(e) => setFrom(e.target.value)} />
          <span className="text-gray-400">sampai</span>
          <input type="date" className="border border-gray-300 rounded-lg px-2 py-1 text-sm" value={to} onChange={(e) => setTo(e.target.value)} />
          <button onClick={loadReports} className="bg-[#1D6DE5] hover:bg-[#1557BB] text-white px-3 py-1.5 rounded-lg text-sm font-medium">Filter</button>
          <button onClick={() => { setToday(); setTimeout(loadReports, 0); }} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium">Hari Ini</button>
          <button onClick={() => { setFrom(''); setTo(''); setTimeout(loadReports, 0); }} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium">Reset</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <StatCard label="Total Pendapatan" value={formatCurrency(data.summary?.totalRevenue || 0)} />
          <StatCard label="Total Transaksi" value={String(data.summary?.totalTransactions || 0)} />
          <StatCard label="Item Terjual" value={String(data.summary?.totalItems || 0)} />
          <StatCard label="Tunai" value={formatCurrency(data.summary?.cashRevenue || 0)} />
          <StatCard label="QRIS" value={formatCurrency(data.summary?.qrisRevenue || 0)} />
        </div>

        <div className="flex gap-2 border-b border-gray-200">
          <button onClick={() => setTab('transactions')} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 ${tab === 'transactions' ? 'border-[#1D6DE5] text-[#1D6DE5]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Receipt size={16} /> Transaksi
          </button>
          <button onClick={() => setTab('products')} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 ${tab === 'products' ? 'border-[#1D6DE5] text-[#1D6DE5]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Package size={16} /> Produk Terjual
          </button>
        </div>

        {tab === 'transactions' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">No Transaksi</th>
                <th className="text-left px-4 py-3 font-medium">Waktu</th>
                <th className="text-left px-4 py-3 font-medium">Kasir</th>
                <th className="text-left px-4 py-3 font-medium">Metode</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-right px-4 py-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.transactions.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-700">{t.transaction_number}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(t.created_at)}</td>
                  <td className="px-4 py-3 text-gray-500">{t.user?.name || '-'}</td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{t.payment_method}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === 'success' ? 'bg-green-100 text-green-700' : t.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">{formatCurrency(Number(t.total))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.transactions.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Tidak ada transaksi</p>}
        </div>
        )}

        {tab === 'products' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">#</th>
                <th className="text-left px-4 py-3 font-medium">Produk</th>
                <th className="text-right px-4 py-3 font-medium">Qty Terjual</th>
                <th className="text-right px-4 py-3 font-medium">Jml Transaksi</th>
                <th className="text-right px-4 py-3 font-medium">Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data.productRevenue || []).map((p, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-700">{p.product_name}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{p.quantity}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{p.transactions}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#1D6DE5]">{formatCurrency(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
            {data.productRevenue && data.productRevenue.length > 0 && (
              <tfoot className="bg-gray-50 font-semibold">
                <tr>
                  <td colSpan={2} className="px-4 py-3 text-gray-700">Total</td>
                  <td className="px-4 py-3 text-right">{data.productRevenue.reduce((s, p) => s + p.quantity, 0)}</td>
                  <td></td>
                  <td className="px-4 py-3 text-right text-[#1D6DE5]">{formatCurrency(data.productRevenue.reduce((s, p) => s + p.revenue, 0))}</td>
                </tr>
              </tfoot>
            )}
          </table>
          {(!data.productRevenue || data.productRevenue.length === 0) && <p className="text-center text-sm text-gray-400 py-8">Belum ada produk terjual pada periode ini</p>}
        </div>
        )}
      </div>
    </AppShell>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
