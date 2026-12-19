import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { CONTACT, telHref, whatsappHref } from '@/lib/contact';

export const metadata: Metadata = { title: 'Contáctenos' };

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contáctenos" crumbs={[{ label: 'Home', href: '/' }, { label: 'Contáctenos' }]} />
      <div className="container" style={{ padding: '40px 24px', display: 'grid', gap: 32 }}>
        <section>
          <h2>Escríbenos o llámanos</h2>
          <p><a href={whatsappHref()} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
          {CONTACT.phones.map((phone) => (
            <p key={phone}><a href={telHref(phone)}>{phone}</a></p>
          ))}
          <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
        </section>

        <section id="sucursales">
          <h2>Sucursales</h2>
          <ul>
            {CONTACT.branches.map((branch) => (
              <li key={branch}>{branch}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
