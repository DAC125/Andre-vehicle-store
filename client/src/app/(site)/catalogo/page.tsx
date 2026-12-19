import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import VehicleGrid from '@/components/VehicleGrid';
import Filters, { type FilterGroup } from '@/components/Filters';
import SortSelect from '@/components/SortSelect';
import Pagination from '@/components/Pagination';
import { getBrands, getFilterOptions, getVehicles } from '@/lib/api';
import { bodyTypeLabel, fuelLabel, transmissionLabel } from '@/lib/format';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'Catálogo de autos usados' };

type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const FILTER_KEYS = ['brand', 'bodyType', 'model', 'year', 'transmission', 'fuel'] as const;

const toOptions = <T extends string | number>(values: T[], label: (v: T) => string = String) =>
  values.map((v) => ({ value: String(v), label: label(v) }));

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams; // en Next 15+ es una Promise

  // Solo se reenvían a la API los parámetros conocidos
  const known = Object.fromEntries(
    [...FILTER_KEYS, 'onOffer', 'sort'].map((key) => [key, one(sp[key])]),
  );

  const [result, brands, options] = await Promise.all([
    getVehicles({ ...known, page: one(sp.page), limit: '9' }),
    getBrands(),
    getFilterOptions(),
  ]);

  const groups: FilterGroup[] = [
    {
      key: 'brand',
      label: 'Marca',
      options: brands
        .filter((b) => b._count.vehicles > 0)
        .map((b) => ({ value: b.name, label: `${b.name} (${b._count.vehicles})` })),
    },
    { key: 'bodyType', label: 'Categorías', options: toOptions(options.bodyTypes, (v) => bodyTypeLabel[v]) },
    { key: 'model', label: 'Modelos', options: toOptions(options.models) },
    { key: 'year', label: 'Años', options: toOptions(options.years) },
    { key: 'transmission', label: 'Transmisión', options: toOptions(options.transmissions, (v) => transmissionLabel[v]) },
    { key: 'fuel', label: 'Combustible', options: toOptions(options.fuels, (v) => fuelLabel[v]) },
  ];

  // Cuando la URL cambia (Atrás, "Limpiar"), esta llave nueva reinicia el estado de Filters
  const filtersKey = FILTER_KEYS.map((k) => known[k] ?? '').join('|');

  return (
    <>
      <PageHeader
        variant="red"
        title="Catálogo"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Catálogo' }]}
      />
      <div className={`container ${styles.layout}`}>
        <Filters key={filtersKey} groups={groups} />
        <section>
          <div className={styles.toolbar}>
            <strong>{result.total} autos encontrados</strong>
            <SortSelect />
          </div>
          <VehicleGrid vehicles={result.items} columns={3} />
          <Pagination page={result.page} totalPages={result.totalPages} params={known} />
        </section>
      </div>
    </>
  );
}
