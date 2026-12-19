import type { Metadata } from 'next';

// El panel no debe aparecer en Google
export const metadata: Metadata = {
  title: { default: 'Administración', template: '%s | Admin Cars Belén' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
