import Link from 'next/link';
import Hero from '@/components/Hero';
import Section from '@/components/Section';
import Stats from '@/components/Stats';
import VehicleGrid from '@/components/VehicleGrid';
import { getVehicles } from '@/lib/api';
import { FEATURES, TESTIMONIALS } from '@/lib/content';
import { formatMonthYear } from '@/lib/format';
import styles from './page.module.css';

export default async function HomePage() {
  const [newest, offers] = await Promise.all([
    getVehicles({ limit: '4' }), // sin sort: la API usa 'newest'
    getVehicles({ onOffer: 'true', limit: '4' }),
  ]);

  // "Vigencia hasta": la fecha de fin más lejana entre las ofertas mostradas
  const endTimes = offers.items.flatMap((v) => (v.offerEndsAt ? [new Date(v.offerEndsAt).getTime()] : []));
  const offersUntil = endTimes.length ? new Date(Math.max(...endTimes)) : null;

  return (
    <>
      <Hero />

      <Section eyebrow="Lo más nuevo" title="Nuevos Ingresos">
        <VehicleGrid vehicles={newest.items} />
        <div className={styles.center}>
          <Link href="/catalogo" className={styles.darkBtn}>Ver todos los autos</Link>
        </div>
      </Section>

      <Stats />

      {offers.items.length > 0 && (
        <Section
          tone="gray"
          eyebrow={offersUntil ? `Vigencia hasta ${formatMonthYear(offersUntil)}` : undefined}
          title="Súper Ofertas de Mes"
          action={<Link href="/catalogo?onOffer=true" className={styles.outlineBtn}>Ver todas</Link>}
        >
          <VehicleGrid vehicles={offers.items} />
        </Section>
      )}

      <Section eyebrow="Lo que dicen" title="Nuestros Clientes sobre Cars Belén">
        <div className={styles.cards}>
          {TESTIMONIALS.map((t, i) => (
            <blockquote key={i} className={styles.testimonial}>
              <strong>{t.name}</strong>
              <p className={styles.car}>{t.car}</p>
              <div className={styles.avatar}>{t.name[0]}</div>
              <p>“{t.comment}”</p>
            </blockquote>
          ))}
        </div>
      </Section>

      <Section tone="gray" eyebrow="Calidad y respaldo" title="Compra Con Confianza">
        <ul className={styles.features}>
          {FEATURES.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}
