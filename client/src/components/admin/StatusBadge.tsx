import { statusLabel } from '@/lib/format';
import type { VehicleStatus } from '@/lib/types';
import styles from './admin.module.css';

export default function StatusBadge({ status }: { status: VehicleStatus }) {
  return <span className={`${styles.badge} ${styles[`status_${status}`]}`}>{statusLabel[status]}</span>;
}
