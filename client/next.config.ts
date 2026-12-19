import type { NextConfig } from 'next';
import { IMAGE_HOSTS } from './src/lib/images';

const nextConfig: NextConfig = {
  // Solo afecta a `npm run dev`: sin esto, abrir el sitio por 127.0.0.1 o por la IP de tu red
  // (por ejemplo desde el celular) bloquea el JavaScript y los botones no responden
  allowedDevOrigins: ['127.0.0.1', '192.168.*.*', '10.*.*.*', '172.16.*.*'],
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: 'https', hostname })),
  },
};

export default nextConfig;
