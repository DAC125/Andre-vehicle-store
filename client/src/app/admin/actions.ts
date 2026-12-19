'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { API_URL, ApiError, TOKEN_COOKIE, adminFetch, describeError } from '@/lib/admin-api';
import { endOfBusinessDay } from '@/lib/format';
import { isAllowedImageUrl, IMAGE_HOSTS } from '@/lib/images';
import type { AdminVehicle, Brand, Extra, FormState } from '@/lib/types';

const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });
const patch = (body: unknown): RequestInit => ({ method: 'PATCH', body: JSON.stringify(body) });

// Después de cambiar datos, el sitio público debe mostrar lo nuevo de inmediato
// (si no, tardaría hasta 60 s en actualizarse por el caché)
const refreshSite = () => revalidatePath('/', 'layout');

// ---------- Sesión ----------

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: formData.get('email'), password: formData.get('password') }),
    cache: 'no-store',
  }).catch(() => null);

  if (!res) return { error: 'No se pudo conectar con el servidor. Inténtalo de nuevo.' };
  const data = await res.json().catch(() => null);
  if (!res.ok) return { error: data?.error ?? 'No se pudo iniciar sesión' };

  (await cookies()).set(TOKEN_COOKIE, data.token, {
    httpOnly: true, // el navegador no deja que ningún script lea esta cookie
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 horas, igual que el token
  });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete(TOKEN_COOKIE);
  redirect('/admin/login');
}

// ---------- Vehículos ----------

const text = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim();
const splitList = (value: string, separator: RegExp) =>
  value.split(separator).map((s) => s.trim()).filter(Boolean);

// Convierte el formulario en el cuerpo que espera la API (y crea la marca o extras nuevos si hace falta)
async function vehicleBody(fd: FormData) {
  let brandId = Number(text(fd, 'brandId'));
  const newBrand = text(fd, 'newBrand');
  if (newBrand) brandId = (await adminFetch<Brand>('/admin/brands', post({ name: newBrand }))).id;
  if (!brandId) throw new ApiError(400, 'Elige una marca o escribe una nueva.');

  const extraIds = fd.getAll('extraIds').map(Number);
  for (const name of splitList(text(fd, 'newExtras'), /,/)) {
    extraIds.push((await adminFetch<Extra>('/admin/extras', post({ name }))).id);
  }

  const images = splitList(text(fd, 'images'), /\r?\n/);
  const bad = images.find((url) => !isAllowedImageUrl(url));
  if (bad) {
    throw new ApiError(400, `Foto no permitida: solo se aceptan enlaces de ${IMAGE_HOSTS.join(', ')}.`);
  }

  return {
    plate: text(fd, 'plate'),
    brandId,
    model: text(fd, 'model'),
    year: Number(text(fd, 'year')),
    price: Number(text(fd, 'price')),
    mileage: Number(text(fd, 'mileage')),
    transmission: text(fd, 'transmission'),
    fuel: text(fd, 'fuel'),
    bodyType: text(fd, 'bodyType'),
    drivetrain: text(fd, 'drivetrain'),
    description: text(fd, 'description'),
    extraIds: [...new Set(extraIds)],
    images,
  };
}

// id = null -> crear; id = texto -> editar. Se enlaza con .bind(null, id) desde la página
export async function saveVehicle(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  let savedId = id;
  try {
    const body = JSON.stringify(await vehicleBody(fd));
    const saved = id
      ? await adminFetch<AdminVehicle>(`/admin/vehicles/${id}`, { method: 'PUT', body })
      : await adminFetch<AdminVehicle>('/admin/vehicles', { method: 'POST', body });
    savedId = saved.id;
  } catch (error) {
    if (error instanceof ApiError) return { error: describeError(error) };
    throw error; // los redirect() de adminFetch también viajan como error: no se deben tragar
  }

  refreshSite();
  if (!id) redirect(`/admin/vehiculos/${savedId}?ok=creado`);
  return { ok: 'Cambios guardados' };
}

// Los botones "Disponible / Reservado / Vendido" traen su valor en name="status"
export async function setStatus(id: string, formData: FormData) {
  await adminFetch(`/admin/vehicles/${id}/status`, patch({ status: String(formData.get('status')) }));
  refreshSite();
}

export async function applyOffer(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  try {
    await adminFetch(
      `/admin/vehicles/${id}/offer`,
      patch({ offerPrice: Number(text(fd, 'offerPrice')), offerEndsAt: endOfBusinessDay(text(fd, 'offerEndsAt')) }),
    );
  } catch (error) {
    if (error instanceof ApiError) return { error: describeError(error) };
    throw error;
  }
  refreshSite();
  return { ok: 'Promoción aplicada' };
}

export async function clearOffer(id: string) {
  await adminFetch(`/admin/vehicles/${id}/offer`, patch({ offerPrice: null, offerEndsAt: null }));
  refreshSite();
}

export async function deleteVehicle(id: string) {
  await adminFetch(`/admin/vehicles/${id}`, { method: 'DELETE' });
  refreshSite();
  redirect('/admin?ok=eliminado');
}
