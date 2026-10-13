import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from './env.js';

export type TokenPayload = { sub: string; role: Role };

export function signToken(payload: TokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '8h' });
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  if (typeof decoded === 'string' || !decoded.sub || !decoded.role) {
    throw new Error('Token inválido');
  }
  return { sub: decoded.sub, role: decoded.role as Role };
}