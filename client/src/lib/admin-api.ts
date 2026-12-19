import 'server-only'; // este archivo nunca debe llegar al navegador: maneja la sesión
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { SessionUser } from './types';

export const API_URL = process.env.API_URL ?? 'http://localhost:4000';
export const TOKEN_COOKIE = 'cb_token';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: { path: (string | number)[] }[],
  ) {
    super(message);
  }
}

// Llama a la API con la sesión del administrador. El token vive en una cookie httpOnly:
// JavaScript del navegador no puede leerlo, solo este código del servidor
export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect('/admin/login');

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: 'no-store', // los datos del panel siempre deben ser los más recientes
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  if (res.status === 401) redirect('/admin/login'); // sesión vencida o inválida
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `La API respondió ${res.status}`, data?.details);
  return data as T;
}

// Quién está conectado (o null). cache() evita repetir la consulta dentro de una misma visita
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  const res = await fetch(`${API_URL}/auth/me`, {
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => null);
  return res?.ok ? ((await res.json()) as SessionUser) : null;
});

const FIELD_LABELS: Record<string, string> = {
  plate: 'Matrícula',
  brandId: 'Marca',
  model: 'Modelo',
  year: 'Año',
  price: 'Precio',
  mileage: 'Kilometraje',
  images: 'Fotos',
  offerPrice: 'Precio de promoción',
  offerEndsAt: 'Fecha de fin',
};

// Convierte el error de la API en un mensaje que entienda quien usa el panel
export function describeError(error: ApiError): string {
  if (error.status === 400 && error.details?.length) {
    const fields = [...new Set(error.details.map((d) => FIELD_LABELS[String(d.path[0])] ?? String(d.path[0])))];
    return `Revisa estos campos: ${fields.join(', ')}.`;
  }
  return error.message;
}
