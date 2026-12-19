import type { CSSProperties } from 'react';
import type { Vehicle } from '@/lib/types';
import VehicleCard from './VehicleCard';
import styles from './VehicleGrid.module.css';

type Props = { vehicles: Vehicle[]; columns?: 3 | 4 };

export default function VehicleGrid({ vehicles, columns = 4 }: Props) {
  if (vehicles.length === 0) return <p>No se encontraron vehículos.</p>;

  return (
    <div className={styles.grid} style={{ '--cols': columns } as CSSProperties}>
      {vehicles.map((v) => (
        <VehicleCard key={v.id} vehicle={v} />
      ))}
    </div>
  );
}
