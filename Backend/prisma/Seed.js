import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

const COUNTRIES_API = 'https://countriesnow.space/api/v0.1/countries';

async function seedRoles() {
  console.log('🌱 Seeding roles...');

  await prisma.role.createMany({
    data: [
      { name: 'admin' },
      { name: 'usuario' },
    ],
    skipDuplicates: true,
  });
}

async function seedDocumentTypes() {
  console.log('🌱 Seeding document types (Colombia)...');

  await prisma.documentType.createMany({
    data: [
      { code: 'CC', name: 'Cédula de ciudadanía', countryCode: 'CO' },
      { code: 'TI', name: 'Tarjeta de identidad', countryCode: 'CO' },
      { code: 'CE', name: 'Cédula de extranjería', countryCode: 'CO' },
      { code: 'PA', name: 'Pasaporte', countryCode: 'CO' },
      { code: 'RC', name: 'Registro civil', countryCode: 'CO' },
      { code: 'PPT', name: 'Permiso por Protección Temporal', countryCode: 'CO' },
      { code: 'NIT', name: 'Número de Identificación Tributaria', countryCode: 'CO' },
    ],
    skipDuplicates: true,
  });
}

async function seedCountriesAndCities() {
  console.log('🌍 Seeding countries and cities...');

  const response = await axios.get(COUNTRIES_API);
  const countries = response.data.data;

  for (const item of countries) {
    const country = await prisma.country.upsert({
      where: { iso2: item.iso2 },
      update: {},
      create: {
        name: item.country,
        iso2: item.iso2,
        iso3: item.iso3,
      },
    });

    const citiesData = item.cities.map((city) => ({
      name: city,
      countryId: country.id,
    }));

    await prisma.city.createMany({
      data: citiesData,
      skipDuplicates: true,
    });

    console.log(`✅ ${item.country} (${item.cities.length} ciudades)`);
  }
}

async function main() {
  console.log('🚀 Iniciando seed...');
  await seedRoles();
  await seedDocumentTypes();
  await seedCountriesAndCities();
  console.log('🎉 Seed finalizada correctamente');
}

main()
  .catch((error) => {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
