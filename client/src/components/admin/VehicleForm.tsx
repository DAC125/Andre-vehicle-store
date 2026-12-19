'use client';

import { bodyTypeLabel, drivetrainLabel, fuelLabel, transmissionLabel } from '@/lib/format';
import type { AdminVehicle, Brand, Extra, FormState } from '@/lib/types';
import styles from './admin.module.css';
import { useFormAction } from './useFormAction';

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  brands: Brand[];
  extras: Extra[];
  vehicle?: AdminVehicle; // si viene, el formulario edita; si no, crea
};

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>{label}</option>
  ));

export default function VehicleForm({ action, brands, extras, vehicle }: Props) {
  const { state, pending, onSubmit } = useFormAction(action);
  const maxYear = new Date().getFullYear() + 1;
  const selectedExtras = new Set(vehicle?.extras.map((e) => e.id));

  return (
    <form onSubmit={onSubmit} className={styles.grid}>
      <label className={styles.field}>
        Matrícula
        <input name="plate" required minLength={5} maxLength={10} defaultValue={vehicle?.plate} placeholder="ABC123" />
        <small>Solo la ve el equipo; el sitio público no la muestra</small>
      </label>

      <label className={styles.field}>
        Marca
        <select name="brandId" defaultValue={vehicle?.brand.id ?? ''}>
          <option value="">— Elegir —</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <small>¿No está en la lista? Escríbela abajo.</small>
      </label>

      <label className={styles.field}>
        Modelo
        <input name="model" required defaultValue={vehicle?.model} placeholder="Corolla" />
      </label>

      <label className={styles.field}>
        Marca nueva (opcional)
        <input name="newBrand" placeholder="Ej: Mazda" />
      </label>

      <label className={styles.field}>
        Año
        <input name="year" type="number" required min={1990} max={maxYear} defaultValue={vehicle?.year} />
      </label>

      <label className={styles.field}>
        Kilometraje
        <input name="mileage" type="number" required min={0} defaultValue={vehicle?.mileage} />
      </label>

      <label className={styles.field}>
        Precio normal
        <input name="price" type="number" required min={1} step="any" defaultValue={vehicle ? Number(vehicle.price) : undefined} />
      </label>

      <label className={styles.field}>
        Transmisión
        <select name="transmission" defaultValue={vehicle?.transmission ?? 'AUTOMATIC'}>{options(transmissionLabel)}</select>
      </label>

      <label className={styles.field}>
        Combustible
        <select name="fuel" defaultValue={vehicle?.fuel ?? 'GASOLINE'}>{options(fuelLabel)}</select>
      </label>

      <label className={styles.field}>
        Carrocería
        <select name="bodyType" defaultValue={vehicle?.bodyType ?? 'SEDAN'}>{options(bodyTypeLabel)}</select>
      </label>

      <label className={styles.field}>
        Tracción
        <select name="drivetrain" defaultValue={vehicle?.drivetrain ?? 'FOUR_BY_TWO'}>{options(drivetrainLabel)}</select>
      </label>

      <label className={`${styles.field} ${styles.full}`}>
        Descripción
        <textarea name="description" defaultValue={vehicle?.description ?? ''} />
      </label>

      <fieldset className={`${styles.field} ${styles.full}`} style={{ border: 0, padding: 0 }}>
        <legend style={{ marginBottom: 4 }}>Equipamiento</legend>
        <div className={styles.checks}>
          {extras.map((extra) => (
            <label key={extra.id}>
              <input type="checkbox" name="extraIds" value={extra.id} defaultChecked={selectedExtras.has(extra.id)} />
              {extra.name}
            </label>
          ))}
        </div>
      </fieldset>

      <label className={`${styles.field} ${styles.full}`}>
        Equipamiento nuevo (opcional)
        <input name="newExtras" placeholder="Separados por coma: Techo solar, Asientos de cuero" />
      </label>

      <label className={`${styles.field} ${styles.full}`}>
        Fotos
        <textarea
          name="images"
          rows={5}
          defaultValue={vehicle?.images.map((i) => i.url).join('\n')}
          placeholder="https://res.cloudinary.com/…/foto1.jpg"
        />
        <small>Un enlace por línea. La primera es la portada. Al guardar reemplazan las fotos anteriores.</small>
      </label>

      <div className={`${styles.formBar} ${styles.full}`}>
        <button className={`${styles.btn} ${styles.primary}`} disabled={pending}>
          {pending ? 'Guardando…' : vehicle ? 'Guardar cambios' : 'Agregar vehículo'}
        </button>
        {state?.ok && <p className={`${styles.notice} ${styles.noticeOk}`} role="status">{state.ok}</p>}
        {state?.error && <p className={`${styles.notice} ${styles.noticeError}`} role="alert">{state.error}</p>}
      </div>
    </form>
  );
}
