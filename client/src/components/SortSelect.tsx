'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export default function SortSelect() {
  const router = useRouter();
  const params = useSearchParams();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const qs = new URLSearchParams(params.toString());
    qs.set('sort', e.target.value);
    qs.delete('page');
    router.push(`/catalogo?${qs}`);
  }

  return (
    <select value={params.get('sort') ?? 'newest'} onChange={onChange} aria-label="Ordenar por">
      <option value="newest">Ordenar: Más recientes</option>
      <option value="price_asc">Precio: menor a mayor</option>
      <option value="price_desc">Precio: mayor a menor</option>
    </select>
  );
}
