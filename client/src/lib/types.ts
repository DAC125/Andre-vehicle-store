export type BodyType = 'SEDAN' | 'HATCHBACK' | 'SUV' | 'PICKUP' | 'VAN' | 'COMMERCIAL';
export type Fuel = 'GASOLINE' | 'DIESEL' | 'HYBRID' | 'ELECTRIC';
export type Transmission = 'MANUAL' | 'AUTOMATIC';
export type Drivetrain = 'FOUR_BY_TWO' | 'FOUR_BY_FOUR';
export type VehicleStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';

export type Brand = { id: number; name: string };
export type BrandWithCount = Brand & { _count: { vehicles: number } };
export type Extra = { id: number; name: string };
export type VehicleImage = { id: string; url: string; position: number };

export type Vehicle = {
  id: string;
  model: string;
  year: number;
  price: string;
  offerPrice: string | null;
  offerEndsAt: string | null;
  mileage: number;
  transmission: Transmission;
  fuel: Fuel;
  bodyType: BodyType;
  drivetrain: Drivetrain;
  description: string | null;
  status: VehicleStatus;
  brand: Brand;
  extras: Extra[];
  images: VehicleImage[];
};

export type VehicleList = {
  items: Vehicle[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type FilterOptions = {
  models: string[];
  years: number[];
  bodyTypes: BodyType[];
  transmissions: Transmission[];
  fuels: Fuel[];
};

// ---- Panel de administración ----
export type Role = 'ADMIN' | 'EDITOR';
export type SessionUser = { id: string; email: string; role: Role };

// En el panel sí se ve la matrícula (la API pública no la envía)
export type AdminVehicle = Vehicle & { plate: string };
export type AdminVehicleList = Omit<VehicleList, 'items'> & { items: AdminVehicle[] };

// Resultado de un formulario del panel: mensaje de éxito o de error
export type FormState = { ok?: string; error?: string } | undefined;
