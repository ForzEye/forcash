import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Clock, LogIn, LogOut } from 'lucide-react';
import { formatCurrency, apiFetch } from '@/lib/format';

export default function ShiftWidget({ collapsed = false }) {
  const { auth } = usePage().props;
  const userId = auth?.user?.id;
  const [shift, setShift] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showInModal, setShowInModal] = useState(false);
  const [showOutModal, setShowOutModal] = useState(false);
  const [openingCash, setOpeningCash] = useState('');
  const [closingCash, setClosingCash] = useState('');
  const [notes, setNotes] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/shifts/current?user_id=${userId}`, { headers: { Accept: 'application/json' } })
      .then(async (r) => {
        if (!r.ok) return null;
        const text = await r.text();
        if (!text || text === 'null') return null;
        try { return JSON.parse(text); } catch { return null; }
      })
      .then((d) => {
        // Only treat as active shift if it has both id and clock_in
        if (d && d.id && d.clock_in) setShift(d);
        else setShift(null);
      })
      .catch(() => setShift(null));
  }, [userId]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  if (!userId) return null;

  async function clockIn() {
    setLoading(true);
    const res = await apiFetch('/api/shifts/clock-in', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, opening_cash: Number(openingCash || 0), notes }),
    });
    setLoading(false);
    if (res.ok) {
      const d = await res.json();
      setShift(d);
      setShowInModal(false);
      setOpeningCash('');
      setNotes('');
    } else {
      const err = await res.json();
      alert(err.error || 'Gagal clock in');
    }
  }

  async function clockOut() {
    setLoading(true);
    const res = await apiFetch('/api/shifts/clock-out', {
      method: 'POST',
      body: JSON.stringify({
        shift_id: shift.id,
        closing_cash: closingCash ? Number(closingCash) : null,
        notes: notes || shift.notes,
      }),
    });
    setLoading(false);
    if (res.ok) {
      setShift(null);
      setShowOutModal(false);
      setClosingCash('');
      setNotes('');
    } else {
      const err = await res.json();
      alert(err.error || 'Gagal clock out');
    }
  }

  function formatDuration(start) {
    const ms = now - new Date(start).getTime();
    const totalMin = Math.floor(ms / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h}j ${m}m`;
  }

  return (
    <>
      {shift ? (
        <div className={`bg-green-50 border border-green-200 rounded-lg p-3 mb-3 ${collapsed ? 'p-1' : ''}`}>
          {!collapsed && (
            <>
              <div className="flex items-center gap-2 text-green-700 text-xs font-medium mb-1">
                <Clock size={14} />
                <span>Sedang Bertugas</span>
              </div>
              <p className="text-sm font-semibold text-gray-700">{formatDuration(shift.clock_in)}</p>
              <p className="text-xs text-gray-500 mb-2">
                Mulai: {new Date(shift.clock_in).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </>
          )}
          <button
            onClick={() => setShowOutModal(true)}
            title={collapsed ? 'Sedang Bertugas — Clock Out' : undefined}
            className={`w-full bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg flex items-center justify-center gap-1 ${collapsed ? 'p-2' : 'py-1.5'}`}
          >
            <LogOut size={12} />
            {!collapsed && 'Clock Out'}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowInModal(true)}
          title={collapsed ? 'Clock In' : undefined}
          className={`w-full bg-[#1D6DE5] hover:bg-[#1557BB] text-white text-xs font-medium rounded-lg flex items-center justify-center gap-1 mb-3 ${collapsed ? 'py-2 px-2' : 'py-2'}`}
        >
          <LogIn size={12} />
          {!collapsed && 'Clock In'}
        </button>
      )}

      {showInModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5">
            <h3 className="text-lg font-bold mb-3">Mulai Shift</h3>
            <label className="block text-sm font-medium mb-1">Kas Awal (Modal Laci)</label>
            <input
              type="number"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
              placeholder="0"
            />
            <label className="block text-sm font-medium mb-1">Catatan (opsional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowInModal(false)} className="flex-1 bg-gray-200 hover:bg-gray-300 py-2 rounded-lg text-sm font-medium">
                Batal
              </button>
              <button
                onClick={clockIn}
                disabled={loading}
                className="flex-1 bg-[#1D6DE5] hover:bg-[#1557BB] text-white py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {loading ? 'Memproses...' : 'Clock In'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showOutModal && shift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5">
            <h3 className="text-lg font-bold mb-1">Akhiri Shift</h3>
            <p className="text-xs text-gray-500 mb-3">
              Durasi: {formatDuration(shift.clock_in)} • Kas Awal: {formatCurrency(Number(shift.opening_cash))}
            </p>
            <label className="block text-sm font-medium mb-1">Kas Akhir (Hitung Fisik Laci)</label>
            <input
              type="number"
              value={closingCash}
              onChange={(e) => setClosingCash(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
              placeholder="0"
            />
            <label className="block text-sm font-medium mb-1">Catatan (opsional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
              placeholder="Misal: selisih krn kembalian"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowOutModal(false)} className="flex-1 bg-gray-200 hover:bg-gray-300 py-2 rounded-lg text-sm font-medium">
                Batal
              </button>
              <button
                onClick={clockOut}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {loading ? 'Memproses...' : 'Clock Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
