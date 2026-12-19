import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '64px 24px', textAlign: 'center' }}>
      <h1>Vehículo no encontrado</h1>
      <p>Puede que ya se haya vendido o que el enlace sea incorrecto.</p>
      <p style={{ marginTop: 16 }}><Link href="/catalogo">Ver el catálogo</Link></p>
    </div>
  );
}
