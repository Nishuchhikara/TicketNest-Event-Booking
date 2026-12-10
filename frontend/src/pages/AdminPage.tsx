import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import { money, toLocalInput, when } from '../format';
import { EventItem } from '../types';

const blank = { code: '', name: '', venue: '', category: 'concert', dateTime: '', price: '', seatsAvailable: '' };

export default function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => api.events().then(setEvents).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setMsg('');
    const body = { ...form, dateTime: new Date(form.dateTime).toISOString(), price: Number(form.price), seatsAvailable: Number(form.seatsAvailable) };
    try {
      editingId ? await api.updateEvent(editingId, body) : await api.createEvent(body);
      setMsg(editingId ? 'Event updated' : 'Event created');
      setForm(blank); setEditingId(null); load();
    } catch (err: any) { setError(err.message); }
  };
  const edit = (ev: EventItem) => {
    setEditingId(ev.id);
    setForm({ code: ev.code, name: ev.name, venue: ev.venue, category: ev.category, dateTime: toLocalInput(ev.dateTime), price: String(ev.price), seatsAvailable: String(ev.seatsAvailable) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const remove = async (ev: EventItem) => {
    if (!window.confirm(`Delete "${ev.name}"? Its bookings will be removed too.`)) return;
    try { await api.deleteEvent(ev.id); load(); } catch (err: any) { setError(err.message); }
  };
  const addSeats = async (ev: EventItem) => {
    const v = window.prompt(`How many seats to add to "${ev.name}"?`, '10');
    if (!v) return;
    try { await api.addSeats(ev.id, Number(v)); load(); } catch (err: any) { setError(err.message); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Admin · Manage events</h1>
      <form onSubmit={submit} className="mt-4 grid gap-3 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
        <h2 className="font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">{editingId ? 'Edit event' : 'Add a new event'}</h2>
        <input className="input" placeholder="Event code (unique)" value={form.code} onChange={set('code')} required />
        <input className="input" placeholder="Name" value={form.name} onChange={set('name')} required />
        <input className="input" placeholder="Venue" value={form.venue} onChange={set('venue')} required />
        <select className="input" value={form.category} onChange={set('category')}>
          {['concert', 'conference', 'sports', 'theatre'].map(c => <option key={c}>{c}</option>)}
        </select>
        <input className="input" type="datetime-local" value={form.dateTime} onChange={set('dateTime')} required />
        <input className="input" type="number" min={0} placeholder="Ticket price (₹)" value={form.price} onChange={set('price')} required />
        <input className="input" type="number" min={0} placeholder="Seats available" value={form.seatsAvailable} onChange={set('seatsAvailable')} required />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-2">
          <button className="btn-primary">{editingId ? 'Save changes' : 'Add event'}</button>
          {editingId && <button type="button" className="btn-ghost" onClick={() => { setEditingId(null); setForm(blank); }}>Cancel edit</button>}
        </div>
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2 lg:col-span-3">{error}</p>}
        {msg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 sm:col-span-2 lg:col-span-3">{msg}</p>}
      </form>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Code</th><th className="p-3">Event</th><th className="p-3">When</th><th className="p-3">Price</th><th className="p-3">Seats</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody>
            {events.map(ev => (
              <tr key={ev.id} className="border-t border-slate-100">
                <td className="p-3 font-mono text-xs">{ev.code}</td>
                <td className="p-3"><b>{ev.name}</b><div className="text-xs text-slate-500">{ev.venue}</div></td>
                <td className="p-3">{when(ev.dateTime)}</td>
                <td className="p-3">{money(ev.price)}</td>
                <td className="p-3">{ev.seatsAvailable}</td>
                <td className="p-3"><div className="flex flex-wrap gap-2">
                  <button className="btn-ghost !px-3 !py-1" onClick={() => edit(ev)}>Edit</button>
                  <button className="btn-ghost !px-3 !py-1" onClick={() => addSeats(ev)}>+ Seats</button>
                  <button className="btn-danger !px-3 !py-1" onClick={() => remove(ev)}>Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
