'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './Filters.module.css';

export type FilterGroup = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

type Selected = Record<string, string[]>;

export default function Filters({ groups }: { groups: FilterGroup[] }) {
  const router = useRouter();
  const current = useSearchParams();
  const [panelOpen, setPanelOpen] = useState(false); // solo se nota en celular y tablet

  // Estado inicial: lo que ya dice la URL
  const [selected, setSelected] = useState<Selected>(() =>
    Object.fromEntries(
      groups.map((g) => [g.key, current.get(g.key)?.split(',').filter(Boolean) ?? []]),
    ),
  );

  const total = Object.values(selected).reduce((sum, list) => sum + list.length, 0);

  function toggle(key: string, value: string) {
    setSelected((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }));
  }

  function search() {
    const qs = new URLSearchParams();
    for (const [key, list] of Object.entries(selected)) {
      if (list.length) qs.set(key, list.join(','));
    }
    // se conservan el orden y el modo ofertas; 'page' no se envía: vuelve a la página 1
    for (const key of ['sort', 'onOffer']) {
      const value = current.get(key);
      if (value) qs.set(key, value);
    }
    router.push(`/catalogo?${qs}`);
    setPanelOpen(false);
  }

  function clear() {
    setSelected(Object.fromEntries(groups.map((g) => [g.key, []])));
    router.push('/catalogo');
    setPanelOpen(false);
  }

  return (
    <aside className={styles.panel}>
      <button
        className={styles.toggle}
        aria-expanded={panelOpen}
        onClick={() => setPanelOpen((o) => !o)}
      >
        Filtros {total > 0 && `(${total})`} {panelOpen ? '▴' : '▾'}
      </button>

      <div className={`${styles.body} ${panelOpen ? styles.open : ''}`}>
        <h2 className={styles.title}>Filtros de búsqueda</h2>

        {groups.map((g) => (
          <details key={g.key} className={styles.group}>
            <summary>
              {g.label} {selected[g.key].length > 0 && `(${selected[g.key].length})`}
            </summary>
            <div className={styles.options}>
              {g.options.map((opt) => (
                <label key={opt.value}>
                  <input
                    type="checkbox"
                    checked={selected[g.key].includes(opt.value)}
                    onChange={() => toggle(g.key, opt.value)}
                  />{' '}
                  {opt.label}
                </label>
              ))}
            </div>
          </details>
        ))}

        <button className={styles.primary} onClick={search}>Realizar búsqueda</button>
        <button className={styles.secondary} onClick={clear}>Limpiar búsqueda</button>
      </div>
    </aside>
  );
}
