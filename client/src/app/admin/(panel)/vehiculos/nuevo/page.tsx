import type { Metadata } from 'next';
import VehicleForm from '@/components/admin/VehicleForm';
import { saveVehicle } from '@/app/admin/actions';
import { adminFetch } from '@/lib/admin-api';
import type { Brand, Extra } from '@/lib/types';
import styles from '@/components/admin/admin.module.css';

export const metadata: Metadata = { title: 'Agregar vehículo' };

export default async function NewVehiclePage() {
  const [brands, extras] = await Promise.all([
    adminFetch<Brand[]>('/brands'),
    adminFetch<Extra[]>('/admin/extras'),
  ]);

  return (
    <>
      <div className={styles.titleRow}>
        <h1>Agregar vehículo</h1>
      </div>
      <section className={styles.card}>
        <p>Después de guardarlo podrás aplicarle una promoción o cambiar su estado.</p>
        <VehicleForm action={saveVehicle.bind(null, null)} brands={brands} extras={extras} />
      </section>
    </>
  );
}
