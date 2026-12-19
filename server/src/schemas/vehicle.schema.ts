import { z } from 'zod';
import { Fuel, Transmission, VehicleStatus, BodyType, Drivetrain } from '@prisma/client';

const csv = <T extends z.ZodType>(item: T) =>
  z
    .preprocess(
      (value) =>
        typeof value === 'string'
          ? value.split(',').map((v) => v.trim()).filter(Boolean)
          : value,
      z.array(item).min(1),
    )
    .optional();

export const idParamSchema = z.object({ id: z.string().min(1) });

export const SORT_OPTIONS = ['newest', 'price_asc', 'price_desc'] as const;

export const listQuerySchema = z.object({
  brand: csv(z.string()),
  bodyType: csv(z.nativeEnum(BodyType)),
  model: csv(z.string()),
  year: csv(z.coerce.number().int()),
  transmission: csv(z.nativeEnum(Transmission)),
  fuel: csv(z.nativeEnum(Fuel)),
  // z.coerce.boolean() convertiría "false" en true, por eso se compara el texto
  onOffer: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  status: z.nativeEnum(VehicleStatus).default('AVAILABLE'),
  sort: z.enum(SORT_OPTIONS).default('newest'),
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
  bodyType: z.nativeEnum(BodyType).optional(),
  drivetrain: z.nativeEnum(Drivetrain).optional(),
  offerPrice: z.number().positive().nullable().optional(),
  offerEndsAt: z.coerce.date().nullable().optional(),
  // URLs de las fotos; la primera es la portada. En el update reemplazan las anteriores
  images: z.array(z.url({ protocol: /^https?$/ })).max(12).optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

// Listado del panel: ve todos los estados y puede buscar por modelo, marca o matrícula
export const adminListQuerySchema = z.object({
  q: z.string().trim().optional(),
  status: z.nativeEnum(VehicleStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const statusSchema = z.object({ status: z.nativeEnum(VehicleStatus) });

// Promoción: precio y fecha juntos, o ambos null para quitarla
export const offerSchema = z
  .object({
    offerPrice: z.number().positive().nullable(),
    offerEndsAt: z.coerce.date().nullable(),
  })
  .refine((o) => (o.offerPrice === null) === (o.offerEndsAt === null), {
    message: 'La promoción necesita precio y fecha de fin',
  });

export const nameSchema = z.object({ name: z.string().trim().min(1).max(60) });

export type ListQuery = z.infer<typeof listQuerySchema>;
export type AdminListQuery = z.infer<typeof adminListQuerySchema>;
export type OfferInput = z.infer<typeof offerSchema>;
export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;