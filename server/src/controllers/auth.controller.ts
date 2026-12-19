import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { DUMMY_HASH, signToken, verifyPassword } from '../lib/auth.js';
import { HttpError } from '../middleware/error.js';
import { loginSchema } from '../schemas/auth.schema.js';

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new HttpError(401, 'Correo o contraseña incorrectos');

  res.json({
    token: signToken({ sub: user.id, role: user.role }),
    user: { id: user.id, email: user.email, role: user.role },
  });
}

export function me(req: Request, res: Response) {
  res.json(req.user);
}
