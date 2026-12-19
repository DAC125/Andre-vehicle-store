export const CONTACT = {
  phones: ['8412-3434', '6290-9073'],
  whatsapp: '50684123434', // confirmar con el cliente
  email: 'info@carsbelen.com',
  branches: ['San Antonio de Belén', 'San Joaquín'],
};

// Reemplazar por las direcciones reales de las redes
export const SOCIALS = [
  { label: 'Facebook', href: 'https://www.facebook.com/' },
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/' },
];

export const telHref = (phone: string = CONTACT.phones[0]) => `tel:+506${phone.replace('-', '')}`;

export function whatsappHref(message = 'Hola, quisiera más información.') {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}
