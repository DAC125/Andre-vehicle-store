import Image from 'next/image';
import Link from 'next/link';
import { CONTACT, SOCIALS } from '@/lib/contact';
import styles from './Footer.module.css';

const columns = [
  {
    title: 'Enlaces',
    links: [{ label: 'Catálogo', href: '/catalogo' }, { label: 'Nosotros', href: '/nosotros' }],
  },
  {
    title: 'Más',
    links: [{ label: 'Contáctenos', href: '/contacto' }, { label: 'Sucursales', href: '/contacto#sucursales' }],
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div>
          <Image src="/logo.png" alt="Cars Belén" width={140} height={48} />
          <p>Venta de vehículos usados con respaldo y confianza.</p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3>{col.title}</h3>
            {col.links.map((l) => (
              <Link key={l.label} href={l.href}>{l.label}</Link>
            ))}
          </div>
        ))}

        <div>
          <h3>Contacto</h3>
          <p>{CONTACT.phones.join(' | ')}</p>
          <p>{CONTACT.email}</p>
          <p>{CONTACT.branches.join(' y ')}</p>
        </div>

        <div>
          <h3>Síguenos</h3>
          {SOCIALS.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))}
        </div>
      </div>
      <p className={`container ${styles.copy}`}>© {new Date().getFullYear()} Cars Belén · Todos los derechos reservados</p>
    </footer>
  );
}
