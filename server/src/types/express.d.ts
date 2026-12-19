import type { Role } from '@prisma/client';

// Le dice a TypeScript que, después de requireAuth, la petición trae el usuario
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: Role };
    }
  }
}

export {};
