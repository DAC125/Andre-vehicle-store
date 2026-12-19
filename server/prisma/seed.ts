import { PrismaClient, Fuel, Transmission, BodyType, Drivetrain, VehicleStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const CATALOG: Record<string, { model: string; bodyType: BodyType }[]> = {
  Toyota: [
    { model: 'Corolla', bodyType: 'SEDAN' },
    { model: 'Hilux', bodyType: 'PICKUP' },
    { model: 'RAV4', bodyType: 'SUV' },
    { model: 'Yaris', bodyType: 'HATCHBACK' },
  ],
  Honda: [
    { model: 'Civic', bodyType: 'SEDAN' },
    { model: 'CR-V', bodyType: 'SUV' },
    { model: 'Fit', bodyType: 'HATCHBACK' },
  ],
  Nissan: [
    { model: 'Sentra', bodyType: 'SEDAN' },
    { model: 'Frontier', bodyType: 'PICKUP' },
    { model: 'Kicks', bodyType: 'SUV' },
  ],
  Hyundai: [
    { model: 'Elantra', bodyType: 'SEDAN' },
    { model: 'Tucson', bodyType: 'SUV' },
    { model: 'Accent', bodyType: 'SEDAN' },
  ],
  Kia: [
    { model: 'Picanto', bodyType: 'HATCHBACK' },
    { model: 'Sportage', bodyType: 'SUV' },
    { model: 'Rio', bodyType: 'SEDAN' },
  ],
  Ford: [
    { model: 'Ranger', bodyType: 'PICKUP' },
    { model: 'Escape', bodyType: 'SUV' },
    { model: 'Fiesta', bodyType: 'HATCHBACK' },
  ],
};

const EXTRA_NAMES = [
  'Aire acondicionado',
  'Cámara de retroceso',
  'Bluetooth',
  'Sensores de parqueo',
  'Asientos de cuero',
  'Techo solar',
  'Pantalla táctil',
  'Control de crucero',
];

const now = new Date();
const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

async function main() {
  // Limpieza (los usuarios no se tocan)
  await prisma.vehicleImage.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.extra.deleteMany();
  await prisma.brand.deleteMany();

  // Extras
  await prisma.extra.createMany({ data: EXTRA_NAMES.map((name) => ({ name })) });
  const extras = await prisma.extra.findMany();

  // Marcas
  const brandIds: Record<string, number> = {};
  for (const name of Object.keys(CATALOG)) {
    const brand = await prisma.brand.create({ data: { name } });
    brandIds[name] = brand.id;
  }

  // Vehículos
  let counter = 0;

  for (const [brandName, models] of Object.entries(CATALOG)) {
    for (const { model, bodyType } of models) {
      counter++;

      const year = faker.number.int({ min: 2012, max: 2024 });
      const price = Math.round(faker.number.int({ min: 6000, max: 45000 }) / 100) * 100;
      const age = now.getFullYear() - year + 1;
      const mileage = Math.round((age * faker.number.int({ min: 8000, max: 18000 })) / 100) * 100;
      const plate =`${faker.string.alpha({ length: 3, casing: 'upper' })}${String(counter).padStart(3, '0')}`;

      const transmission: Transmission = faker.helpers.weightedArrayElement([
        { weight: 7, value: Transmission.AUTOMATIC },
        { weight: 3, value: Transmission.MANUAL },
      ]);

      const fuel: Fuel =
        bodyType === 'PICKUP'
          ? faker.helpers.arrayElement([Fuel.DIESEL, Fuel.GASOLINE])
          : faker.helpers.weightedArrayElement([
              { weight: 8, value: Fuel.GASOLINE },
              { weight: 1, value: Fuel.HYBRID },
              { weight: 1, value: Fuel.ELECTRIC },
            ]);

      const drivetrain: Drivetrain =
        bodyType === 'PICKUP' || bodyType === 'SUV'
          ? faker.helpers.arrayElement([Drivetrain.FOUR_BY_TWO, Drivetrain.FOUR_BY_FOUR])
          : Drivetrain.FOUR_BY_TWO;

      // Casi todos disponibles; algunos vendidos o reservados para probar el filtro por estado
      const status: VehicleStatus =
        counter % 11 === 0 ? 'SOLD' : counter % 13 === 0 ? 'RESERVED' : 'AVAILABLE';

      // 1 de cada 4 con oferta vigente hasta fin de mes
      const onOffer = counter % 4 === 0;

      await prisma.vehicle.create({
        data: {
          plate,
          brandId: brandIds[brandName],
          model,
          year,
          price,
          mileage,
          transmission,
          fuel,
          bodyType,
          drivetrain,
          status,
          description: `${brandName} ${model} ${year} en excelentes condiciones, con revisión mecánica completa e historial verificado.`,
          offerPrice: onOffer ? Math.round(price * 0.9) : null,
          offerEndsAt: onOffer ? endOfMonth : null,
          extras: {
            connect: faker.helpers
              .arrayElements(extras, { min: 2, max: 5 })
              .map((e) => ({ id: e.id })),
          },
          images: {
            create: Array.from({ length: faker.number.int({ min: 3, max: 5 }) }, (_, position) => ({
              url: `https://picsum.photos/seed/${plate}-${position}/800/600`,
              position,
            })),
          },
        },
      });
    }
  }

  console.log(`Seed listo: ${counter} vehículos, ${extras.length} extras, ${Object.keys(CATALOG).length} marcas.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());