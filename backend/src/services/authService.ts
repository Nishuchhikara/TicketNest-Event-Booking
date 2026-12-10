import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { DB } from '../db';
import { HttpError } from '../errors';
import { validateRegistration } from '../validation';

export type Role = 'user' | 'admin';
export interface AuthUser { id: number; name: string; email: string; role: Role }

/** Handles registration and login. Admin role is granted via a configured email allow-list. */
export class AuthService {
  constructor(private db: DB, private jwtSecret: string, private adminEmails: string[]) {}

  register(body: unknown): AuthUser {
    const { name, email, password } = validateRegistration(body);
    if (this.db.prepare('SELECT 1 FROM users WHERE email = ?').get(email))
      throw new HttpError(409, 'Email is already registered');
    const role: Role = this.adminEmails.map(e => e.toLowerCase()).includes(email) ? 'admin' : 'user';
    const hash = bcrypt.hashSync(password, 10);
    const info = this.db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)')
      .run(name, email, hash, role);
    return { id: Number(info.lastInsertRowid), name, email, role };
  }

  login(body: any): { token: string; user: AuthUser } {
    const email = String(body?.email ?? '').toLowerCase();
    const row: any = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || typeof body?.password !== 'string' || !bcrypt.compareSync(body.password, row.password_hash))
      throw new HttpError(401, 'Invalid email or password');
    const user: AuthUser = { id: row.id, name: row.name, email: row.email, role: row.role };
    const token = jwt.sign(user, this.jwtSecret, { expiresIn: '8h' });
    return { token, user };
  }

  verify(token: string): AuthUser {
    try {
      const p = jwt.verify(token, this.jwtSecret) as any;
      return { id: p.id, name: p.name, email: p.email, role: p.role };
    } catch {
      throw new HttpError(401, 'Invalid or expired token');
    }
  }
}
