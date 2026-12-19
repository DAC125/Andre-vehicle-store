import Image from 'next/image';
import Link from 'next/link';
import { setStatus } from '@/app/admin/actions';
import PriceTag from '@/components/PriceTag';
import { formatKm, isOfferActive, vehicleTitle } from '@/lib/format';
import type { AdminVehicle } from '@/lib/types';
import StatusBadge from './StatusBadge';
import styles from './admin.module.css';

export default function VehicleRow({ vehicle }: { vehicle: AdminVehicle }) {
  const cover = vehicle.images[0];
  const changeStatus = setStatus.bind(null, vehicle.id); // la acción ya sabe de qué vehículo es

  return (
    <article className={styles.row}>
      <div className={styles.thumb}>
        {cover && <Image src={cover.url} alt="" fill sizes="96px" style={{ objectFit: 'cover' }} />}
      </div>

      <div className={styles.info}>
        <strong>{vehicleTitle(vehicle)} {vehicle.year}</strong>
        <p className={styles.meta}>
          <span className={styles.plate}>{vehicle.plate}</span> · {formatKm(vehicle.mileage)}
        </p>
      </div>

      <div className={styles.priceBox}>
        <PriceTag vehicle={vehicle} />
        <StatusBadge status={vehicle.status} />
        {isOfferActive(vehicle) && <span className={`${styles.badge} ${styles.promo}`}>Promoción</span>}
      </div>

      <div className={styles.actions}>
        <Link href={`/admin/vehiculos/${vehicle.id}`} className={`${styles.btn} ${styles.small} ${styles.dark}`}>
          Editar
        </Link>
        <form action={changeStatus}>
          {vehicle.status !== 'SOLD' && (
            <button name="status" value="SOLD" className={`${styles.btn} ${styles.small}`}>Marcar vendido</button>
          )}
          {vehicle.status === 'AVAILABLE' && (
            <button name="status" value="RESERVED" className={`${styles.btn} ${styles.small}`}>Reservar</button>
          )}
          {vehicle.status !== 'AVAILABLE' && (
            <button name="status" value="AVAILABLE" className={`${styles.btn} ${styles.small}`}>Disponible</button>
          )}
        </form>
      </div>
    </article>
  );
}
