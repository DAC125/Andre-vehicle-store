import type { BrandWithCount, FilterOptions, Vehicle, VehicleList } from './types';

const API_URL = process.env.API_URL ?? 'http://localhost:4000';

type Params = Record<string, string | undefined>;

function request(path: string, params: Params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) qs.set(key, value); // descarta vacíos
  }
  const query = qs.toString();
  // Las respuestas se guardan 60 s: el catálogo cambia poco y así no golpeamos la API en cada visita
  return fetch(`${API_URL}${path}${query ? `?${query}` : ''}`, { next: { revalidate: 60 } });
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`La API respondió ${res.status}`);
  return res.json();
}

export const getVehicles = async (params: Params = {}) =>
  json<VehicleList>(await request('/vehicles', params));

export const getBrands = async () => json<BrandWithCount[]>(await request('/brands'));

export const getFilterOptions = async () =>
  json<FilterOptions>(await request('/vehicles/filters'));

export async function getVehicle(id: string): Promise<Vehicle | null> {
  const res = await request(`/vehicles/${id}`);
  if (res.status === 404) return null;
  return json<Vehicle>(res);
}
