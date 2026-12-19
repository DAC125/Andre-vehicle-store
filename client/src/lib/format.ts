import type { BodyType, Drivetrain, Fuel, Transmission, Vehicle, VehicleStatus } from './types';

const CURRENCY = 'USD'; // cambiar a 'CRC' si el cliente publica en colones

export const formatPrice = (value: string | number) =>
  new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(Number(value));

export const formatKm = (n: number) => `${new Intl.NumberFormat('es-CR').format(n)} km`;

export const formatMonthYear = (date: Date) =>
  new Intl.DateTimeFormat('es-CR', { month: '2-digit', year: 'numeric' }).format(date);

export const bodyTypeLabel: Record<BodyType, string> = {
  SEDAN: 'Sedán', HATCHBACK: 'Hatchback', SUV: 'SUV', PICKUP: 'Pickup', VAN: 'Van', COMMERCIAL: 'Comercial',
};
export const fuelLabel: Record<Fuel, string> = {
  GASOLINE: 'Gasolina', DIESEL: 'Diésel', HYBRID: 'Híbrido', ELECTRIC: 'Eléctrico',
};
export const transmissionLabel: Record<Transmission, string> = {
  AUTOMATIC: 'Automático', MANUAL: 'Manual',
};
export const drivetrainLabel: Record<Drivetrain, string> = {
  FOUR_BY_TWO: '4 × 2', FOUR_BY_FOUR: '4 × 4',
};

type OfferFields = { offerPrice: string; offerEndsAt: string };

// "Vigente" = tiene precio de oferta y su fecha de fin no ha pasado
export function isOfferActive<T extends Pick<Vehicle, 'offerPrice' | 'offerEndsAt'>>(
  v: T,
): v is T & OfferFields {
  return v.offerPrice !== null && v.offerEndsAt !== null && new Date(v.offerEndsAt) >= new Date();
}

export const vehicleTitle = (v: Vehicle) => `${v.brand.name} ${v.model}`;

export const vehicleSummary = (v: Vehicle) =>
  `${transmissionLabel[v.transmission]} · ${fuelLabel[v.fuel]} · ${drivetrainLabel[v.drivetrain]}`;

export const statusLabel: Record<VehicleStatus, string> = {
  AVAILABLE: 'Disponible', RESERVED: 'Reservado', SOLD: 'Vendido',
};

// Las promociones vencen al final del día en Costa Rica (UTC-6, sin horario de verano)
const BUSINESS_TZ = 'America/Costa_Rica';
const BUSINESS_UTC_OFFSET = '-06:00';

// 'YYYY-MM-DD' de hoy, o de una fecha ISO, en hora de Costa Rica
export const businessDate = (date: Date | string = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TZ }).format(new Date(date));

// '2026-12-31' -> '2026-12-31T23:59:59-06:00' (lo que espera la API)
export const endOfBusinessDay = (day: string) => `${day}T23:59:59${BUSINESS_UTC_OFFSET}`;

export const formatDate = (date: Date | string) =>
  new Intl.DateTimeFormat('es-CR', { dateStyle: 'medium', timeZone: BUSINESS_TZ }).format(new Date(date));
