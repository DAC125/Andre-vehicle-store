import { PrismaClient, type Role } from '@prisma/client';
import { hashPassword } from '../src/lib/auth.js';

// Uso: npm run create-admin -- correo@ejemplo.com ClaveSegura123 ADMIN
// Si el correo ya existe, le cambia la contraseña y el rol (sirve para recuperar acceso)
const [email, password, roleArg = 'EDITOR'] = process.argv.slice(2);

if (!email || !password || !['ADMIN', 'EDITOR'].includes(roleArg)) {
  console.error('Uso: npm run create-admin -- <correo> <contraseña> [ADMIN|EDITOR]');
  process.exit(1);
}
if (password.length < 8) {
  console.error('La contraseña debe tener al menos 8 caracteres');
  process.exit(1);
}

const prisma = new PrismaClient();
const role = roleArg as Role;
const normalized = email.trim().toLowerCase();
const passwordHash = await hashPassword(password);

const user = await prisma.user.upsert({
  where: { email: normalized },
  update: { passwordHash, role },
  create: { email: normalized, passwordHash, role },
});

console.log(`Usuario listo: ${user.email} (${user.role})`);
await prisma.$disconnect();
