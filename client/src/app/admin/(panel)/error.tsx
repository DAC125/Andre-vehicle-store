'use client';

import styles from '@/components/admin/admin.module.css';

export default function PanelError({ reset }: { reset: () => void }) {
  return (
    <div className={styles.empty}>
      <h2>Algo salió mal</h2>
      <p>No se pudo completar la acción. Revisa tu conexión e inténtalo de nuevo.</p>
      <button onClick={reset} className={`${styles.btn} ${styles.dark}`} style={{ marginTop: 16 }}>
        Reintentar
      </button>
    </div>
  );
}
