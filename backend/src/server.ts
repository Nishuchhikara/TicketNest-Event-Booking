import { createApp } from './app';
import { openDatabase } from './db';

const port = Number(process.env.PORT ?? 4000);
const db = openDatabase(process.env.DB_FILE ?? 'tickets.db');
const adminEmails = (process.env.ADMIN_EMAILS ?? 'admin@example.com').split(',').map(s => s.trim());
const app = createApp({ db, jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me', adminEmails });

app.listen(port, () => console.log(`API running on http://localhost:${port} (admin emails: ${adminEmails.join(', ')})`));
