'use client';

import { useState } from 'react';
import { applyOffer } from '@/app/admin/actions';
import { businessDate, formatDate, formatPrice, isOfferActive } from '@/lib/format';
import type { AdminVehicle } from '@/lib/types';
import styles from './admin.module.css';
import { useFormAction } from './useFormAction';

type Props = {
  vehicle: Pick<AdminVehicle, 'id' | 'price' | 'offerPrice' | 'offerEndsAt'>;
  today: string; // 'YYYY-MM-DD' de hoy en Costa Rica: no se permiten fechas pasadas
  clear: () => Promise<void>; // acción "quitar promoción", ya enlazada al vehículo
};

export default function PromoForm({ vehicle, today, clear }: Props) {
  const { state, pending, onSubmit } = useFormAction(applyOffer.bind(null, vehicle.id));
  const [offerPrice, setOfferPrice] = useState(vehicle.offerPrice ? String(Number(vehicle.offerPrice)) : '');

  const price = Number(vehicle.price);
  const discount = offerPrice && Number(offerPrice) < price ? Math.round((1 - Number(offerPrice) / price) * 100) : null;
  const active = isOfferActive(vehicle);

  return (
    <>
      <p className={styles.hint}>
        Precio normal: <strong>{formatPrice(vehicle.price)}</strong>.{' '}
        {active && vehicle.offerEndsAt && <>Promoción vigente hasta el {formatDate(vehicle.offerEndsAt)}.</>}
        {!active && vehicle.offerPrice && <>La promoción anterior ya venció.</>}
        {!vehicle.offerPrice && <>Este vehículo no tiene promoción.</>}
      </p>

      <form onSubmit={onSubmit} className={styles.grid} style={{ marginTop: 12 }}>
        <label className={styles.field}>
          Precio de promoción
          <input
            name="offerPrice"
            type="number"
            min={1}
            max={price - 1}
            step="any"
            required
            value={offerPrice}
            onChange={(e) => setOfferPrice(e.target.value)}
          />
          <small>{discount ? `Descuento de ${discount}%` : 'Debe ser menor al precio normal'}</small>
        </label>
        <label className={styles.field}>
          Vigente hasta
          <input
            name="offerEndsAt"
            type="date"
            min={today}
            required
            defaultValue={vehicle.offerEndsAt ? businessDate(vehicle.offerEndsAt) : ''}
          />
          <small>La promoción termina al final de ese día</small>
        </label>

        <div className={`${styles.formBar} ${styles.full}`}>
          <button className={`${styles.btn} ${styles.primary}`} disabled={pending}>
            {pending ? 'Guardando…' : vehicle.offerPrice ? 'Actualizar promoción' : 'Aplicar promoción'}
          </button>
          {state?.ok && <p className={`${styles.notice} ${styles.noticeOk}`} role="status">{state.ok}</p>}
          {state?.error && <p className={`${styles.notice} ${styles.noticeError}`} role="alert">{state.error}</p>}
        </div>
      </form>

      {vehicle.offerPrice && (
        <form action={clear} style={{ marginTop: 12 }}>
          <button className={`${styles.btn} ${styles.danger} ${styles.small}`}>Quitar promoción</button>
        </form>
      )}
    </>
  );
}
