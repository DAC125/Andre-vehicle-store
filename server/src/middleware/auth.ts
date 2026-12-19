import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { verifyToken } from '../lib/auth.js';
import { HttpError } from './error.js';

// Exige "Authorization: Bearer <token>" y confirma que el usuario todavía existe
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Inicia sesión para continuar');

  let userId: string;
  try {
    userId = verifyToken(header.slice(7)).sub;
  } catch {
    throw new HttpError(401, 'Sesión inválida o vencida');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });
  if (!user) throw new HttpError(401, 'Sesión inválida o vencida');

  req.user = user;
  next();
}

// Se usa después de requireAuth: limita una ruta a ciertos roles
export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'No tienes permiso para esta acción');
    }
    next();
  };
