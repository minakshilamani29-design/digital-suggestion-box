import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Category-to-department mapping seed.
 * Creates departments (with ward/area placeholders) and maps each suggestion
 * category to a primary department. Safe to run multiple times.
 */
const DEPARTMENTS = [
  {
    name: 'Public Works Department',
    wardArea: 'City-wide',
    description: 'Roads, streets, and general civic infrastructure.',
    categories: ['ROADS'],
  },
  {
    name: 'Sanitation Department',
    wardArea: 'City-wide',
    description: 'Waste collection, cleanliness, and sanitation services.',
    categories: ['SANITATION'],
  },
  {
    name: 'Water Supply Department',
    wardArea: 'City-wide',
    description: 'Water supply, pipelines, and related issues.',
    categories: ['WATER'],
  },
  {
    name: 'Electricity Department',
    wardArea: 'City-wide',
    description: 'Street lighting and local electrical infrastructure.',
    categories: ['ELECTRICITY'],
  },
  {
    name: 'Public Safety Department',
    wardArea: 'City-wide',
    description: 'Public safety, traffic concerns, and community safety reporting.',
    categories: ['PUBLIC_SAFETY'],
  },
  {
    name: 'Parks and Recreation Department',
    wardArea: 'City-wide',
    description: 'Parks, playgrounds, and public recreation spaces.',
    categories: ['PARKS'],
  },
  {
    name: 'Health Department',
    wardArea: 'City-wide',
    description: 'Public health services and community health concerns.',
    categories: ['HEALTH'],
  },
  {
    name: 'Education Department',
    wardArea: 'City-wide',
    description: 'Public education facilities and school-related civic issues.',
    categories: ['EDUCATION'],
  },
  {
    name: 'General Administration',
    wardArea: 'City-wide',
    description: 'General civic matters that do not fit a specific department.',
    categories: ['OTHER'],
  },
];

async function main() {
  for (const dept of DEPARTMENTS) {
    const department = await prisma.department.upsert({
      where: { name: dept.name },
      update: {
        wardArea: dept.wardArea,
        description: dept.description,
      },
      create: {
        name: dept.name,
        wardArea: dept.wardArea,
        description: dept.description,
      },
    });

    for (const category of dept.categories) {
      await prisma.departmentCategoryMap.upsert({
        where: { category },
        update: { departmentId: department.id },
        create: {
          category,
          departmentId: department.id,
        },
      });
    }
  }

  console.log('Seed complete: departments and category mappings are ready.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
