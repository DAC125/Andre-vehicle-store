import Link from 'next/link';
import styles from '@/components/admin/admin.module.css';

export default function VehicleNotFound() {
  return (
    <div className={styles.empty}>
      <h2>Vehículo no encontrado</h2>
      <p>Puede que ya haya sido eliminado.</p>
      <Link href="/admin" className={`${styles.btn} ${styles.dark}`} style={{ marginTop: 16 }}>
        Volver al listado
      </Link>
    </div>
  );
}
