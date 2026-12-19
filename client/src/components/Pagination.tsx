import Link from 'next/link';
import styles from './Pagination.module.css';

type Props = {
  page: number;
  totalPages: number;
  params: Record<string, string | undefined>;
  basePath?: string; // el panel admin la reutiliza con '/admin'
};

export default function Pagination({ page, totalPages, params, basePath = '/catalogo' }: Props) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) qs.set(key, value);
    }
    qs.set('page', String(p));
    return `${basePath}?${qs}`;
  };

  // 1 … anterior, actual, siguiente … última
  const numbers = [1, page - 1, page, page + 1, totalPages]
    .filter((p, i, all) => p >= 1 && p <= totalPages && all.indexOf(p) === i)
    .sort((a, b) => a - b);

  const items: (number | 'gap')[] = [];
  numbers.forEach((n, i) => {
    if (i > 0 && n - numbers[i - 1] > 1) items.push('gap');
    items.push(n);
  });

  return (
    <nav aria-label="Paginación" className={styles.nav}>
      {page > 1 && <Link href={href(page - 1)} aria-label="Anterior">‹</Link>}
      {items.map((item, i) =>
        item === 'gap' ? (
          <span key={`gap-${i}`}>…</span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-current={item === page ? 'page' : undefined}
            className={item === page ? styles.current : undefined}
          >
            {item}
          </Link>
        ),
      )}
      {page < totalPages && <Link href={href(page + 1)} aria-label="Siguiente">›</Link>}
    </nav>
  );
}
