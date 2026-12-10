import { openDatabase } from './db';
import { EventService } from './services/eventService';

/** Adds a few demo events. Run with `npm run seed`. */
const db = openDatabase(process.env.DB_FILE ?? 'tickets.db');
const svc = new EventService(db);
const day = 86400000;
const demo = [
  { code: 'ROCK-01', name: 'Rock Revival Night', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'concert', price: 1500, seatsAvailable: 120, d: 10 },
  { code: 'DEV-24', name: 'Dev Summit 2027', venue: 'Pune Expo Centre', category: 'conference', price: 2500, seatsAvailable: 300, d: 25 },
  { code: 'IPL-FAN', name: 'Fan Cricket Cup Final', venue: 'Wankhede Stadium, Mumbai', category: 'sports', price: 900, seatsAvailable: 500, d: 15 },
  { code: 'DRAMA-7', name: 'The Last Act', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', price: 600, seatsAvailable: 60, d: 6 },
];
for (const e of demo) {
  try {
    const { d, ...rest } = e;
    svc.create({ ...rest, dateTime: new Date(Date.now() + d * day).toISOString() });
    console.log('added', e.code);
  } catch (err: any) { console.log('skipped', e.code, '-', err.message); }
}
