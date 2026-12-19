// Dominios desde los que se aceptan fotos. Lo usan next.config.ts (para que next/image las cargue)
// y el panel admin (para rechazar enlaces de otros sitios antes de guardarlos)
export const IMAGE_HOSTS = [
  'res.cloudinary.com', // fotos reales del cliente
  'picsum.photos', // fotos de prueba del seed
  'fastly.picsum.photos',
];

export const isAllowedImageUrl = (url: string) => {
  try {
    const { protocol, hostname } = new URL(url);
    return (protocol === 'https:' || protocol === 'http:') && IMAGE_HOSTS.includes(hostname);
  } catch {
    return false;
  }
};
