import type { ReactNode } from 'react';
import styles from './Section.module.css';

type Props = {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  tone?: 'white' | 'gray';
  children: ReactNode;
};

export default function Section({ title, eyebrow, action, tone = 'white', children }: Props) {
  return (
    <section className={tone === 'gray' ? styles.gray : undefined}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.head}>
          <div>
            {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
            <h2>{title}</h2>
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}
