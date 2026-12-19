import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Cars Belén | Autos usados', template: '%s | Cars Belén' },
  description: 'Venta de vehículos usados revisados y garantizados en San Antonio de Belén y San Joaquín.',
};

// El layout raíz solo arma la página; el sitio público y el panel admin ponen su propio marco
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
