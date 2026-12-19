import { STATS } from '@/lib/content';
import styles from './Stats.module.css';

export default function Stats() {
  return (
    <section className={styles.stats}>
      <div className={`container ${styles.grid}`}>
        {STATS.map((s) => (
          <div key={s.label}>
            <strong>{s.value}</strong>
            <p>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
