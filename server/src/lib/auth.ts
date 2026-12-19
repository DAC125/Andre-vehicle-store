import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';

export type TokenPayload = { sub: string; role: Role };

// Se lee al usarlo (no al importar) para que dotenv ya haya cargado el .env
function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 16) {
    throw new Error('Falta JWT_SECRET en server/.env (mínimo 16 caracteres)');
  }
  return value;
}

// Nunca se guarda la contraseña: solo su "huella" (hash). El 12 es el costo de calcularla
export const hashPassword = (plain: string) => bcrypt.hash(plain, 12);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

export const signToken = (payload: TokenPayload) =>
  jwt.sign(payload, secret(), { expiresIn: '8h' });

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, secret());
  if (typeof decoded === 'string' || typeof decoded.sub !== 'string') {
    throw new Error('Token inválido');
  }
  return { sub: decoded.sub, role: decoded.role as Role };
}

// Huella de relleno: si el correo no existe igual se compara contra esta, para que
// tarde lo mismo y nadie descubra qué correos están registrados midiendo el tiempo
export const DUMMY_HASH = bcrypt.hashSync('relleno-no-es-una-clave', 12);
