'use client';

import { login } from '@/app/admin/actions';
import styles from './admin.module.css';
import { useFormAction } from './useFormAction';

export default function LoginForm() {
  const { state, pending, onSubmit } = useFormAction(login);

  return (
    <form onSubmit={onSubmit}>
      <label className={styles.field}>
        Correo
        <input name="email" type="email" autoComplete="username" required autoFocus />
      </label>
      <label className={styles.field}>
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state?.error && <p className={`${styles.notice} ${styles.noticeError}`} role="alert">{state.error}</p>}
      <button className={`${styles.btn} ${styles.primary}`} disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
