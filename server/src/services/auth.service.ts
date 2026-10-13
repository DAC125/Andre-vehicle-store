import * as argon2 from 'argon2';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../lib/jwt.js';
import { HttpError } from '../middleware/error.js';

// Hash falso para gastar el mismo tiempo cuando el email no existe
const DUMMY_HASH = await argon2.hash('no-existe');

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  const ok = await argon2.verify(user?.passwordHash ?? DUMMY_HASH, password);
  if (!user || !ok) {
    throw new HttpError(401, 'Credenciales inválidas');
  }

  const token = signToken({ sub: user.id, role: user.role });
  return { token, user: { id: user.id, email: user.email, role: user.role } };
}

export function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, role: true },
  });
}