import { z } from 'zod';
import { Fuel, Transmission, VehicleStatus } from '@prisma/client';

export const idParamSchema = z.object({ id: z.string().min(1) });

// Los query params llegan como texto, por eso z.coerce
export const listQuerySchema = z.object({
  brand: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  year: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const createVehicleSchema = z.object({
  plate: z
    .string()
    .trim()
    .min(5)
    .max(10)
    .transform((s) => s.toUpperCase().replace(/[\s-]/g, '')),
  brandId: z.number().int().positive(),
  model: z.string().trim().min(1),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1),
  price: z.number().positive(),
  mileage: z.number().int().nonnegative(),
  transmission: z.nativeEnum(Transmission),
  fuel: z.nativeEnum(Fuel),
  description: z.string().optional(),
  status: z.nativeEnum(VehicleStatus).optional(),
  extraIds: z.array(z.number().int()).optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

export type ListQuery = z.infer<typeof listQuerySchema>;
export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;