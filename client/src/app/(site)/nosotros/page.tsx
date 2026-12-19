import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Stats from '@/components/Stats';

export const metadata: Metadata = { title: 'Nosotros' };

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Nosotros" crumbs={[{ label: 'Home', href: '/' }, { label: 'Nosotros' }]} />
      <section className="container" style={{ padding: '40px 24px', maxWidth: 800 }}>
        <p style={{ lineHeight: 1.6 }}>
          Cars Belén vende vehículos usados revisados y garantizados, con respaldo por escrito y el
          historial verificado de cada unidad. Llevamos más de 9 años en el mercado y atendemos en dos
          sucursales: San Antonio de Belén y San Joaquín.
        </p>
      </section>
      <Stats />
    </>
  );
}
