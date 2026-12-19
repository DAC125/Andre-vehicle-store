import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Gallery from '@/components/Gallery';
import PageHeader from '@/components/PageHeader';
import PriceTag from '@/components/PriceTag';
import VehicleGrid from '@/components/VehicleGrid';
import { getVehicle, getVehicles } from '@/lib/api';
import { telHref, whatsappHref } from '@/lib/contact';
import {
  drivetrainLabel,
  formatKm,
  fuelLabel,
  transmissionLabel,
  vehicleTitle,
} from '@/lib/format';
import styles from './page.module.css';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const vehicle = await getVehicle(id);
  if (!vehicle) return { title: 'Vehículo no encontrado' };

  const title = `${vehicleTitle(vehicle)} ${vehicle.year}`;
  const description = `${title}, ${formatKm(vehicle.mileage)}, ${transmissionLabel[vehicle.transmission]}, ${fuelLabel[vehicle.fuel]}.`;
  const cover = vehicle.images[0]?.url;

  return { title, description, openGraph: { title, description, images: cover ? [cover] : [] } };
}

export default async function VehiclePage({ params }: Props) {
  const { id } = await params;
  const vehicle = await getVehicle(id);
  if (!vehicle) notFound();

  const title = vehicleTitle(vehicle);
  const available = vehicle.status === 'AVAILABLE';
  const specs = [
    ['Año', String(vehicle.year)],
    ['Kilometraje', formatKm(vehicle.mileage)],
    ['Transmisión', transmissionLabel[vehicle.transmission]],
    ['Combustible', fuelLabel[vehicle.fuel]],
    ['Tracción', drivetrainLabel[vehicle.drivetrain]],
  ];

  const sameBrand = await getVehicles({ brand: vehicle.brand.name, limit: '5' });
  const related = sameBrand.items.filter((v) => v.id !== vehicle.id).slice(0, 4);

  return (
    <>
      <PageHeader
        title={title}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Catálogo', href: '/catalogo' }, { label: title }]}
      />

      <div className={`container ${styles.top}`}>
        <Gallery images={vehicle.images} alt={`${title} ${vehicle.year}`} />

        <aside className={styles.card}>
          <h2>{title}</h2>
          <PriceTag vehicle={vehicle} size="lg" />
          <dl className={styles.specs}>
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          {available ? (
            <>
              <a
                href={whatsappHref(`Hola, me interesa el ${title} ${vehicle.year}.`)}
                className={styles.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                Escribir por WhatsApp
              </a>
              <a href={telHref()} className={styles.call}>Llamar ahora</a>
            </>
          ) : (
            <p className={styles.notice}>
              Este vehículo ya no está disponible. Mira los autos relacionados o el catálogo.
            </p>
          )}
        </aside>
      </div>

      {vehicle.description && (
        <section className={`container ${styles.block}`}>
          <h2>Descripción</h2>
          <p>{vehicle.description}</p>
        </section>
      )}

      {vehicle.extras.length > 0 && (
        <section className={`container ${styles.block}`}>
          <h2>Equipamiento</h2>
          <ul className={styles.chips}>
            {vehicle.extras.map((e) => (
              <li key={e.id}>{e.name}</li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className={`container ${styles.block}`}>
          <h2>Autos relacionados</h2>
          <VehicleGrid vehicles={related} />
        </section>
      )}
    </>
  );
}
