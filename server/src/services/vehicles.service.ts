import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import type {
  AdminListQuery,
  ListQuery,
  CreateVehicleInput,
  OfferInput,
  UpdateVehicleInput,
} from '../schemas/vehicle.schema.js';

const include = {
  brand: true,
  extras: true,
  images: { orderBy: { position: 'asc' as const } },
};

const ORDERS: Record<ListQuery['sort'], Prisma.VehicleOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
};

export async function listVehicles(q: ListQuery) {
  const where: Prisma.VehicleWhereInput = {
    status: q.status,
    brand: q.brand ? { name: { in: q.brand, mode: 'insensitive' } } : undefined,
    bodyType: q.bodyType ? { in: q.bodyType } : undefined,
    model: q.model ? { in: q.model, mode: 'insensitive' } : undefined,
    year: q.year ? { in: q.year } : undefined,
    transmission: q.transmission ? { in: q.transmission } : undefined,
    fuel: q.fuel ? { in: q.fuel } : undefined,
    // oferta vigente = tiene precio de oferta y su fecha de fin no ha pasado
    ...(q.onOffer && { offerPrice: { not: null }, offerEndsAt: { gte: new Date() } }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.vehicle.findMany({
      where,
      include,
      omit: { plate: true },
      orderBy: ORDERS[q.sort],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.vehicle.count({ where }),
  ]);

  return {
    items,
    total,
    page: q.page,
    limit: q.limit,
    totalPages: Math.ceil(total / q.limit),
  };
}

export async function getVehicle(id: string) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id }, include, omit:{plate:true}});
  if (!vehicle) throw new HttpError(404, 'Vehículo no encontrado');
  return vehicle;
}

// La promoción debe tener precio y fecha juntos, y el precio de oferta debe ser menor al normal
function assertOffer(price: number, offerPrice: number | null, offerEndsAt: Date | null) {
  if ((offerPrice === null) !== (offerEndsAt === null)) {
    throw new HttpError(400, 'La promoción necesita precio y fecha de fin');
  }
  if (offerPrice !== null && offerPrice >= price) {
    throw new HttpError(400, 'El precio de promoción debe ser menor al precio normal');
  }
}

const toImages = (urls: string[]) => urls.map((url, position) => ({ url, position }));

export function createVehicle(input: CreateVehicleInput) {
  const { extraIds, images, ...data } = input;
  assertOffer(data.price, data.offerPrice ?? null, data.offerEndsAt ?? null);
  return prisma.vehicle.create({
    data: {
      ...data,
      extras: { connect: (extraIds ?? []).map((extraId) => ({ id: extraId })) },
      images: { create: toImages(images ?? []) },
    },
    include,
  });
}

export async function updateVehicle(id: string, input: UpdateVehicleInput) {
  const { extraIds, images, ...data } = input;

  const current = await prisma.vehicle.findUnique({
    where: { id },
    select: { price: true, offerPrice: true, offerEndsAt: true },
  });
  if (!current) throw new HttpError(404, 'Vehículo no encontrado');

  // Se revisa con los valores finales (los nuevos si vienen, los actuales si no)
  assertOffer(
    data.price ?? Number(current.price),
    data.offerPrice !== undefined ? data.offerPrice : current.offerPrice && Number(current.offerPrice),
    data.offerEndsAt !== undefined ? data.offerEndsAt : current.offerEndsAt,
  );

  return prisma.vehicle.update({
    where: { id },
    data: {
      ...data,
      ...(extraIds && { extras: { set: extraIds.map((extraId) => ({ id: extraId })) } }),
      // Si vienen fotos, se reemplazan todas (la primera queda de portada)
      ...(images && { images: { deleteMany: {}, create: toImages(images) } }),
    },
    include,
  });
}

// Aplica o quita una promoción (precio y fecha en null = quitar)
export async function setOffer(id: string, { offerPrice, offerEndsAt }: OfferInput) {
  if (offerEndsAt && offerEndsAt < new Date()) {
    throw new HttpError(400, 'La fecha de fin de la promoción debe ser futura');
  }
  return updateVehicle(id, { offerPrice, offerEndsAt });
}

// ---- Panel de administración: ve todos los estados y también la matrícula ----

export async function listVehiclesAdmin(q: AdminListQuery) {
  const where: Prisma.VehicleWhereInput = {
    status: q.status,
    ...(q.q && {
      OR: [
        { model: { contains: q.q, mode: 'insensitive' } },
        { plate: { contains: q.q.replace(/[\s-]/g, ''), mode: 'insensitive' } },
        { brand: { name: { contains: q.q, mode: 'insensitive' } } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.vehicle.findMany({
      where,
      include,
      orderBy: { updatedAt: 'desc' },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.vehicle.count({ where }),
  ]);

  return { items, total, page: q.page, limit: q.limit, totalPages: Math.ceil(total / q.limit) };
}

export async function getVehicleAdmin(id: string) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id }, include });
  if (!vehicle) throw new HttpError(404, 'Vehículo no encontrado');
  return vehicle;
}

export const listExtras = () => prisma.extra.findMany({ orderBy: { name: 'asc' } });

// Si ya existe (sin importar mayúsculas) se devuelve esa; así no hay duplicados "toyota" / "Toyota"
export async function createBrand(name: string) {
  const existing = await prisma.brand.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
  return existing ?? prisma.brand.create({ data: { name } });
}

export async function createExtra(name: string) {
  const existing = await prisma.extra.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
  return existing ?? prisma.extra.create({ data: { name } });
}

export async function deleteVehicle(id: string) {
  await prisma.vehicle.delete({ where: { id } });
}

export async function getFilterOptions() {
  const rows = await prisma.vehicle.findMany({
    where: { status: 'AVAILABLE' },
    select: { model: true, year: true, bodyType: true, transmission: true, fuel: true },
  });

  const unique = <T>(values: T[]) => [...new Set(values)];

  return {
    models: unique(rows.map((r) => r.model)).sort((a, b) => a.localeCompare(b)),
    years: unique(rows.map((r) => r.year)).sort((a, b) => b - a),
    bodyTypes: unique(rows.map((r) => r.bodyType)),
    transmissions: unique(rows.map((r) => r.transmission)),
    fuels: unique(rows.map((r) => r.fuel)),
  };
}