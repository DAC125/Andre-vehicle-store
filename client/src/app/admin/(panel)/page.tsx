import type { Metadata } from 'next';
import Link from 'next/link';
import Pagination from '@/components/Pagination';
import VehicleRow from '@/components/admin/VehicleRow';
import { adminFetch } from '@/lib/admin-api';
import { statusLabel } from '@/lib/format';
import type { AdminVehicleList } from '@/lib/types';
import styles from '@/components/admin/admin.module.css';

export const metadata: Metadata = { title: 'Vehículos' };

type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Mensajes fijos: la URL solo trae una clave, nunca texto libre
const FLASH: Record<string, string> = { eliminado: 'Vehículo eliminado' };

export default async function AdminHome({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = one(sp.q)?.trim() || undefined;
  const status = one(sp.status) && one(sp.status)! in statusLabel ? one(sp.status) : undefined;
  const page = one(sp.page);
  const flash = FLASH[one(sp.ok) ?? ''];

  const qs = new URLSearchParams();
  if (q) qs.set('q', q);
  if (status) qs.set('status', status);
  if (page) qs.set('page', page);
  const data = await adminFetch<AdminVehicleList>(`/admin/vehicles?${qs}`);

  return (
    <>
      <div className={styles.titleRow}>
        <div>
          <h1>Vehículos</h1>
          <p className={styles.sub}>{data.total} {data.total === 1 ? 'vehículo' : 'vehículos'}</p>
        </div>
        <Link href="/admin/vehiculos/nuevo" className={`${styles.btn} ${styles.primary}`}>
          + Agregar vehículo
        </Link>
      </div>

      {flash && <p className={`${styles.notice} ${styles.noticeOk}`} role="status">{flash}</p>}

      {/* Formulario GET: al buscar solo cambia la URL (?q=...), igual que los filtros del catálogo */}
      <form className={styles.search} action="/admin" method="get">
        <input name="q" defaultValue={q} placeholder="Buscar por marca, modelo o matrícula" />
        <select name="status" defaultValue={status ?? ''}>
          <option value="">Todos los estados</option>
          {Object.entries(statusLabel).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button className={`${styles.btn} ${styles.dark}`}>Buscar</button>
      </form>

      {data.items.length === 0 ? (
        <p className={styles.empty}>No hay vehículos con esos criterios.</p>
      ) : (
        <div className={styles.list}>
          {data.items.map((vehicle) => <VehicleRow key={vehicle.id} vehicle={vehicle} />)}
        </div>
      )}

      <Pagination page={data.page} totalPages={data.totalPages} params={{ q, status }} basePath="/admin" />
    </>
  );
}
