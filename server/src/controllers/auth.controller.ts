import type { Request, Response } from 'express';
import { loginSchema } from '../schemas/auth.schema.js';
import * as service from '../services/auth.service.js';
import { HttpError } from '../middleware/error.js';
import { env } from '../lib/env.js';

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);
  const { token, user } = await service.login(email, password);

  res.cookie('token', token, { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 });
  res.json({ user });
}

export async function me(req: Request, res: Response) {
  if (!req.user) throw new HttpError(401, 'No autenticado');
  const user = await service.getUserById(req.user.id);
  if (!user) throw new HttpError(401, 'Usuario no existe');
  res.json({ user });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie('token', cookieOptions);
  res.status(204).send();
}