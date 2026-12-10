import { useState } from 'react';
import { api } from '../api';
import { money, when } from '../format';
import { EventItem } from '../types';

export default function BookModal({ event, onClose, onBooked }: { event: EventItem; onClose: () => void; onBooked: () => void }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true); setError('');
    try { await api.book(event.id, tickets); onBooked(); onClose(); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-slate-800">{event.name}</h2>
        <p className="text-sm text-slate-500">{when(event.dateTime)} · {event.venue}</p>
        <label className="mt-5 block text-sm font-medium text-slate-700">Number of tickets</label>
        <input className="input mt-1" type="number" min={1} max={event.seatsAvailable} value={tickets}
          onChange={e => setTickets(Number(e.target.value))} />
        <p className="mt-1 text-xs text-slate-500">{event.seatsAvailable} seats left</p>
        <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
          <span className="text-sm text-slate-600">Total</span>
          <span className="text-lg font-bold text-indigo-700">{money(event.price * (tickets > 0 ? tickets : 0))}</span>
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <div className="mt-5 flex gap-2">
          <button className="btn-ghost flex-1" onClick={onClose}>Close</button>
          <button className="btn-primary flex-1" onClick={confirm} disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</button>
        </div>
      </div>
    </div>
  );
}
