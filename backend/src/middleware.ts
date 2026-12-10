import { NextFunction, Request, Response } from 'express';
import { AuthService, AuthUser } from './services/authService';
import { HttpError } from './errors';

declare global {
  namespace Express { interface Request { user?: AuthUser } }
}

export const authenticate = (auth: AuthService) => (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) return next(new HttpError(401, 'Authentication required'));
  try { req.user = auth.verify(header.slice(7)); next(); } catch (e) { next(e); }
};

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) =>
  req.user?.role === 'admin' ? next() : next(new HttpError(403, 'Admin access required'));

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};

/** Parses a positive integer route param or fails with 404. */
export const idParam = (v: string): number => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, 'Not found');
  return n;
};
