import Image from 'next/image';
import Link from 'next/link';
import type { Vehicle } from '@/lib/types';
import { formatKm, isOfferActive, vehicleSummary, vehicleTitle } from '@/lib/format';
import PriceTag from './PriceTag';
import styles from './VehicleCard.module.css';

export default function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const cover = vehicle.images[0];

  return (
    <Link href={`/catalogo/${vehicle.id}`} className={styles.card}>
      <div className={styles.photo}>
        {isOfferActive(vehicle) && <span className={styles.badge}>Ofertas</span>}
        {cover ? (
          <Image
            src={cover.url}
            alt={`${vehicleTitle(vehicle)} ${vehicle.year}`}
            fill
            sizes="(max-width: 900px) 50vw, 25vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <span>Sin foto</span>
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.row}>
          <strong>{vehicleTitle(vehicle)}</strong>
          <span>{vehicle.year}</span>
        </div>
        <PriceTag vehicle={vehicle} />
        <p className={styles.meta}>{formatKm(vehicle.mileage)}</p>
        <p className={styles.meta}>{vehicleSummary(vehicle)}</p>
      </div>
    </Link>
  );
}
