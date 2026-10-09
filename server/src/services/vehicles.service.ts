import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import type {
  ListQuery,
  CreateVehicleInput,
  UpdateVehicleInput,
} from '../schemas/vehicle.schema.js';

const include = {
  brand: true,
  extras: true,
  images: { orderBy: { position: 'asc' as const } },
};

export async function listVehicles(q: ListQuery) {
  const where: Prisma.VehicleWhereInput = {
    price: { gte: q.minPrice, lte: q.maxPrice },
    year: q.year,
    brand: q.brand
      ? { name: { equals: q.brand, mode: 'insensitive' } }
      : undefined,
  };

  const [items, total] = await prisma.$transaction([
    prisma.vehicle.findMany({
      where,
      include,
      orderBy: { createdAt: 'desc' },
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
  const vehicle = await prisma.vehicle.findUnique({ where: { id }, include });
  if (!vehicle) throw new HttpError(404, 'Vehículo no encontrado');
  return vehicle;
}

export function createVehicle(input: CreateVehicleInput) {
  const { extraIds, ...data } = input;
  return prisma.vehicle.create({
    data: {
      ...data,
      extras: { connect: (extraIds ?? []).map((extraId) => ({ id: extraId })) },
    },
    include,
  });
}

export function updateVehicle(id: string, input: UpdateVehicleInput) {
  const { extraIds, ...data } = input;
  return prisma.vehicle.update({
    where: { id },
    data: {
      ...data,
      ...(extraIds && {
        extras: { set: extraIds.map((extraId) => ({ id: extraId })) },
      }),
    },
    include,
  });
}

export async function deleteVehicle(id: string) {
  await prisma.vehicle.delete({ where: { id } });
}