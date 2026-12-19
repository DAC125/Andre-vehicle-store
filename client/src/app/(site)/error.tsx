'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="container" style={{ padding: '64px 24px', textAlign: 'center' }}>
      <h2>No pudimos cargar la información</h2>
      <p>Inténtalo de nuevo en unos segundos.</p>
      <button onClick={reset} style={{ marginTop: 16, padding: '8px 16px' }}>Reintentar</button>
    </div>
  );
}
