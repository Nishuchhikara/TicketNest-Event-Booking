import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import BookModal from '../components/BookModal';
import { categoryStyle, hasStarted, money, when } from '../format';
import { EventItem } from '../types';

const empty = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<EventItem | null>(null);
  const [toast, setToast] = useState('');

  const load = useCallback(async (f = filters) => {
    setLoading(true); setError('');
    const qs = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => {
      if (!v) return;
      qs.set(k, k === 'from' || k === 'to' ? new Date(v).toISOString() : v);
    });
    try { setEvents(qs.toString() ? await api.search(qs.toString()) : await api.events()); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(empty); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFilters({ ...filters, [k]: e.target.value });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Upcoming events</h1>
      <form onSubmit={e => { e.preventDefault(); load(); }} className="mt-4 grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder="Search by name" value={filters.name} onChange={set('name')} />
        <input className="input" placeholder="Venue" value={filters.venue} onChange={set('venue')} />
        <select className="input" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {['concert', 'conference', 'sports', 'theatre'].map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
        <div className="flex gap-2">
          <input className="input" type="number" min={0} placeholder="Min ₹" value={filters.minPrice} onChange={set('minPrice')} />
          <input className="input" type="number" min={0} placeholder="Max ₹" value={filters.maxPrice} onChange={set('maxPrice')} />
        </div>
        <label className="text-xs text-slate-500">From<input className="input mt-1" type="datetime-local" value={filters.from} onChange={set('from')} /></label>
        <label className="text-xs text-slate-500">To<input className="input mt-1" type="datetime-local" value={filters.to} onChange={set('to')} /></label>
        <div className="flex items-end gap-2 lg:col-span-2">
          <button className="btn-primary">Search</button>
          <button type="button" className="btn-ghost" onClick={() => { setFilters(empty); load(empty); }}>Clear</button>
        </div>
      </form>

      {toast && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{toast}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}
      {loading ? <p className="mt-8 text-center text-slate-500">Loading events…</p> :
        events.length === 0 ? <p className="mt-8 text-center text-slate-500">No upcoming events match your search.</p> : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map(ev => {
            const soldOut = ev.seatsAvailable === 0, started = hasStarted(ev.dateTime);
            return (
              <article key={ev.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition hover:shadow-md">
                <div className="h-2 bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${categoryStyle[ev.category] ?? 'bg-slate-100 text-slate-700'}`}>{ev.category}</span>
                    <span className="text-xs text-slate-400">{ev.code}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-800">{ev.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">📍 {ev.venue}</p>
                  <p className="text-sm text-slate-500">🗓️ {when(ev.dateTime)}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-xl font-extrabold text-indigo-700">{money(ev.price)}</p>
                      <p className={`text-xs ${ev.seatsAvailable < 10 ? 'text-rose-600' : 'text-slate-500'}`}>{soldOut ? 'Sold out' : `${ev.seatsAvailable} seats left`}</p>
                    </div>
                    <button className="btn-primary" disabled={soldOut || started} onClick={() => setBooking(ev)}>
                      {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {booking && <BookModal event={booking} onClose={() => setBooking(null)}
        onBooked={() => { setToast(`Booked "${booking.name}" 🎉 See it in My Bookings.`); load(); }} />}
    </div>
  );
}
