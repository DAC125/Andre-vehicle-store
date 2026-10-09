import { PrismaClient, Fuel, Transmission } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const CATALOG: Record<string, string[]> = {
  Toyota: ['Corolla', 'Hilux', 'RAV4', 'Yaris'],
  Honda: ['Civic', 'CR-V', 'Fit'],
  Nissan: ['Sentra', 'Frontier', 'Kicks'],
  Hyundai: ['Elantra', 'Tucson', 'Accent'],
  Kia: ['Picanto', 'Sportage', 'Rio'],
  Ford: ['Ranger', 'Escape', 'Fiesta'],
};

const EXTRAS = [
  'Aros de lujo',
  'Asientos de cuero',
  'Techo solar',
  'Cámara de reversa',
  'Pantalla táctil',
  'Sensores de parqueo',
];

async function main() {
  // Limpia vehículos para poder correr el seed varias veces
  // (las imágenes se borran en cascada)
  await prisma.vehicle.deleteMany();

  // upsert: crea si no existe, no duplica si ya existe
  for (const name of EXTRAS) {
    await prisma.extra.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  let counter = 0;

  for (const [brandName, models] of Object.entries(CATALOG)) {
    const brand = await prisma.brand.upsert({
      where: { name: brandName },
      update: {},
      create: { name: brandName },
    });

    for (const model of models) {
      counter++;

      await prisma.vehicle.create({
        data: {
          plate: `SEED${String(counter).padStart(3, '0')}`,
          model,
          year: faker.number.int({ min: 2012, max: 2025 }),
          price: faker.number.int({ min: 6000, max: 45000 }),
          mileage: faker.number.int({ min: 0, max: 180000 }),
          transmission: faker.helpers.arrayElement(Object.values(Transmission)),
          fuel: faker.helpers.arrayElement(Object.values(Fuel)),
          description: faker.lorem.sentence(),
          brandId: brand.id,
          extras: {
            connect: faker.helpers
              .arrayElements(EXTRAS, { min: 2, max: 3 })
              .map((name) => ({ name })),
          },
          images: {
            create: [0, 1, 2].map((position) => ({
              url: `https://picsum.photos/seed/${brandName}-${model}-${position}/800/600`,
              position,
            })),
          },
        },
      });
    }
  }

  console.log(`Seed listo: ${counter} vehículos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());