'use client';

import styles from './admin.module.css';

// Pide confirmación antes de enviar: eliminar no se puede deshacer
export default function DeleteButton({ action }: { action: () => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm('¿Eliminar este vehículo definitivamente? No se puede deshacer.')) {
          event.preventDefault();
        }
      }}
    >
      <button className={`${styles.btn} ${styles.danger}`}>Eliminar vehículo</button>
    </form>
  );
}
