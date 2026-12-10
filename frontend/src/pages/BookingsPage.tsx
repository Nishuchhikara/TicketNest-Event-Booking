import { useEffect, useState } from 'react';
import { api } from '../api';
import { hasStarted, money, when } from '../format';
import { Booking } from '../types';

export default function BookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = () => api.myBookings().then(setItems).catch(e => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (id: number) => {
    if (!window.confirm('Cancel this booking?')) return;
    setError('');
    try { await api.cancel(id); await load(); } catch (e: any) { setError(e.message); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">My bookings</h1>
      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}
      {loading ? <p className="mt-8 text-center text-slate-500">Loading…</p> :
        items.length === 0 ? <p className="mt-8 text-center text-slate-500">You haven't booked anything yet.</p> : (
        <ul className="mt-5 space-y-4">
          {items.map(b => {
            const canCancel = b.status === 'confirmed' && b.event && !hasStarted(b.event.dateTime);
            return (
              <li key={b.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-bold text-slate-800">{b.event?.name}</h2>
                  <p className="text-sm text-slate-500">{b.event && when(b.event.dateTime)} · {b.event?.venue}</p>
                  <p className="mt-1 text-sm text-slate-600">{b.tickets} ticket{b.tickets > 1 ? 's' : ''} · <b>{money(b.totalPrice)}</b> · booked {when(b.bookedAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>{b.status}</span>
                  {canCancel && <button className="btn-danger" onClick={() => cancel(b.id)}>Cancel</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
