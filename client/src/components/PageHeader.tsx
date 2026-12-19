import Link from 'next/link';
import styles from './PageHeader.module.css';

type Crumb = { label: string; href?: string };
type Props = { title: string; crumbs: Crumb[]; variant?: 'red' | 'black' };

export default function PageHeader({ title, crumbs, variant = 'black' }: Props) {
  return (
    <section className={`${styles.header} ${styles[variant]}`}>
      <div className="container">
        <nav className={styles.crumbs}>
          {crumbs.map((c, i) => (
            <span key={c.label}>
              {c.href ? <Link href={c.href}>{c.label}</Link> : c.label}
              {i < crumbs.length - 1 && ' / '}
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
      </div>
    </section>
  );
}
