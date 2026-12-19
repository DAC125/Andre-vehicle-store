import type { NextFunction, Request, Response } from 'express';
import { HttpError } from './error.js';

// Limita los intentos de login por IP + correo (en memoria: se reinicia al reiniciar el servidor)
export function loginLimiter(max = 10, windowMs = 15 * 60 * 1000) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, _res: Response, next: NextFunction) => {
    const now = Date.now();
    if (hits.size > 1000) {
      for (const [key, hit] of hits) if (hit.resetAt < now) hits.delete(key);
    }

    const key = `${req.ip}:${String(req.body?.email ?? '').toLowerCase()}`;
    const hit = hits.get(key);

    if (!hit || hit.resetAt < now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    hit.count += 1;
    if (hit.count > max) {
      throw new HttpError(429, 'Demasiados intentos. Intenta de nuevo en unos minutos.');
    }
    next();
  };
}
