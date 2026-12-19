import type { Vehicle } from '@/lib/types';
import { formatPrice, isOfferActive } from '@/lib/format';
import styles from './PriceTag.module.css';

type Props = {
  vehicle: Pick<Vehicle, 'price' | 'offerPrice' | 'offerEndsAt'>;
  size?: 'md' | 'lg';
};

export default function PriceTag({ vehicle, size = 'md' }: Props) {
  if (isOfferActive(vehicle)) {
    return (
      <p className={`${styles.price} ${styles[size]}`}>
        <span>{formatPrice(vehicle.offerPrice)}</span>
        <s className={styles.old}>{formatPrice(vehicle.price)}</s>
      </p>
    );
  }
  return (
    <p className={`${styles.price} ${styles[size]}`}>
      <span>{formatPrice(vehicle.price)}</span>
    </p>
  );
}
