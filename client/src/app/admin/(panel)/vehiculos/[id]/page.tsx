import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DeleteButton from '@/components/admin/DeleteButton';
import PromoForm from '@/components/admin/PromoForm';
import StatusBadge from '@/components/admin/StatusBadge';
import VehicleForm from '@/components/admin/VehicleForm';
import { clearOffer, deleteVehicle, saveVehicle, setStatus } from '@/app/admin/actions';
import { ApiError, adminFetch, getSession } from '@/lib/admin-api';
import { businessDate, statusLabel, vehicleTitle } from '@/lib/format';
import type { AdminVehicle, Brand, Extra, VehicleStatus } from '@/lib/types';
import styles from '@/components/admin/admin.module.css';

export const metadata: Metadata = { title: 'Editar vehículo' };

async function loadVehicle(id: string) {
  try {
    return await adminFetch<AdminVehicle>(`/admin/vehicles/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export default async function EditVehiclePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  const [vehicle, brands, extras, user] = await Promise.all([
    loadVehicle(id),
    adminFetch<Brand[]>('/brands'),
    adminFetch<Extra[]>('/admin/extras'),
    getSession(),
  ]);

  const changeStatus = setStatus.bind(null, id);

  return (
    <>
      <div className={styles.titleRow}>
        <div>
          <h1>{vehicleTitle(vehicle)} {vehicle.year}</h1>
          <p className={styles.sub}>
            <StatusBadge status={vehicle.status} /> · <Link href="/admin">← Volver al listado</Link>
            {vehicle.status === 'AVAILABLE' && (
              <> · <Link href={`/catalogo/${id}`} target="_blank" rel="noopener noreferrer">Ver en el sitio ↗</Link></>
            )}
          </p>
        </div>
      </div>

      {sp.ok === 'creado' && (
        <p className={`${styles.notice} ${styles.noticeOk}`} role="status">
          Vehículo agregado. Ya aparece en el catálogo; puedes aplicarle una promoción aquí abajo.
        </p>
      )}

      <section className={styles.card}>
        <h2>Estado</h2>
        <p>Los vehículos reservados o vendidos dejan de aparecer en el catálogo público.</p>
        <form action={changeStatus} className={styles.statusButtons}>
          {(Object.keys(statusLabel) as VehicleStatus[]).map((status) => (
            <button
              key={status}
              name="status"
              value={status}
              disabled={vehicle.status === status}
              className={`${styles.btn} ${vehicle.status === status ? styles.current : ''}`}
            >
              {statusLabel[status]}
            </button>
          ))}
        </form>
      </section>

      <section className={styles.card}>
        <h2>Promoción</h2>
        <p>Los vehículos con promoción vigente salen en «Súper Ofertas» y muestran el precio tachado.</p>
        <PromoForm vehicle={vehicle} today={businessDate()} clear={clearOffer.bind(null, id)} />
      </section>

      <section className={styles.card}>
        <h2>Datos del vehículo</h2>
        <p>Matrícula, precio, fotos y demás información.</p>
        <VehicleForm action={saveVehicle.bind(null, id)} brands={brands} extras={extras} vehicle={vehicle} />
      </section>

      {user?.role === 'ADMIN' && (
        <section className={`${styles.card} ${styles.dangerZone}`}>
          <h2>Eliminar</h2>
          <p>Si el auto solo se vendió, mejor márcalo como vendido: así queda el historial.</p>
          <DeleteButton action={deleteVehicle.bind(null, id)} />
        </section>
      )}
    </>
  );
}
