import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { getSession } from '@/lib/admin-api';
import styles from '@/components/admin/admin.module.css';

export const metadata: Metadata = { title: 'Iniciar sesión' };

export default async function LoginPage() {
  if (await getSession()) redirect('/admin'); // ya tiene sesión: directo al panel

  return (
    <main className={styles.loginPage}>
      <div className={styles.loginCard}>
        <h1>Cars Belén · Administración</h1>
        <p className={styles.sub}>Ingresa con tu correo y contraseña.</p>
        <LoginForm />
      </div>
    </main>
  );
}
