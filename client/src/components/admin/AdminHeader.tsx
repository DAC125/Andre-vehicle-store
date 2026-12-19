import Link from 'next/link';
import { logout } from '@/app/admin/actions';
import type { SessionUser } from '@/lib/types';
import styles from './admin.module.css';

export default function AdminHeader({ user }: { user: SessionUser }) {
  return (
    <header className={styles.header}>
      <div className={`${styles.wrap} ${styles.headerBar}`}>
        <Link href="/admin" className={styles.brand}>
          Cars Belén <span>Admin</span>
        </Link>
        <nav className={styles.nav}>
          <Link href="/admin">Vehículos</Link>
          <Link href="/admin/vehiculos/nuevo">Agregar vehículo</Link>
          <Link href="/" target="_blank" rel="noopener noreferrer">Ver sitio ↗</Link>
        </nav>
        <div className={styles.user}>
          <span>{user.email}</span>
          <form action={logout}>
            <button className={styles.linkBtn}>Salir</button>
          </form>
        </div>
      </div>
    </header>
  );
}
