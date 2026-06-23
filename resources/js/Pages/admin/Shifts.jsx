import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AppShell from '@/Components/AppShell';
import { formatCurrency } from '@/lib/format';
import { Calendar, Clock } from 'lucide-react';

export default function ShiftsPage() {
  const [shifts, setShifts] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  function load() {
    let url = '/api/shifts?';
    if (from) url += `from=${from}&`;
    if (to) url += `to=${to}&`;
    fetch(url).then((r) => r.json()).then(setShifts);
  }

  useEffect(() => { load(); }, []);

  function fmtDate(d) {
    return new Date(d).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
  }

  function duration(s) {
    const start = new Date(s.clock_in).getTime();
    const end = s.clock_out ? new Date(s.clock_out).getTime() : Date.now();
    const totalMin = Math.floor((end - start) / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h}j ${m}m`;
  }

  function diff(s) {
    if (s.closing_cash == null) return null;
    return Number(s.closing_cash) - Number(s.opening_cash);
  }

  return (
    <AppShell>
      <Head title="Shift Kasir" />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Shift Kasir</h2>
        </div>

        <div className="flex flex-wrap gap-2 items-center bg-white p-3 rounded-xl border border-gray-200">
          <Calendar size={16} className="text-gray-400" />
          <input type="date" className="border border-gray-300 rounded-lg px-2 py-1 text-sm" value={from} onChange={(e) => setFrom(e.target.value)} />
          <span className="text-gray-400">sampai</span>
          <input type="date" className="border border-gray-300 rounded-lg px-2 py-1 text-sm" value={to} onChange={(e) => setTo(e.target.value)} />
          <button onClick={load} className="bg-[#1D6DE5] hover:bg-[#1557BB] text-white px-3 py-1.5 rounded-lg text-sm font-medium">Filter</button>
          <button onClick={() => { setFrom(''); setTo(''); setTimeout(load, 0); }} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium">Reset</button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Kasir</th>
                <th className="text-left px-4 py-3 font-medium">Clock In</th>
                <th className="text-left px-4 py-3 font-medium">Clock Out</th>
                <th className="text-left px-4 py-3 font-medium">Durasi</th>
                <th className="text-right px-4 py-3 font-medium">Kas Awal</th>
                <th className="text-right px-4 py-3 font-medium">Kas Akhir</th>
                <th className="text-right px-4 py-3 font-medium">Selisih</th>
                <th className="text-left px-4 py-3 font-medium">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {shifts.map((s) => {
                const d = diff(s);
                return (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-700">{s.user?.name || '-'}</td>
                    <td className="px-4 py-3 text-gray-500">{fmtDate(s.clock_in)}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {s.clock_out ? fmtDate(s.clock_out) : (
                        <span className="inline-flex items-center gap-1 text-green-600 text-xs font-medium">
                          <Clock size={12} /> Aktif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{duration(s)}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{formatCurrency(Number(s.opening_cash))}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{s.closing_cash != null ? formatCurrency(Number(s.closing_cash)) : '-'}</td>
                    <td className="px-4 py-3 text-right">
                      {d == null ? '-' : (
                        <span className={d < 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                          {d >= 0 ? '+' : ''}{formatCurrency(d)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">{s.notes || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {shifts.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-8">Belum ada data shift</p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
