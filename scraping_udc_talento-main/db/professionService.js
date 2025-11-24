// db/professionService.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function getAllowedProfessions() {
  const professions = await prisma.profession.findMany();
  return professions.map((p) => p.name.toLowerCase());
}

export async function searchProfessions(query) {
  const normalizedQuery = query.toLowerCase();

  const results = await prisma.profession.findMany();
  return results.filter((p) =>
    p.name.toLowerCase().includes(normalizedQuery)
  );
}

export async function createProfession(name) {
  return await prisma.profession.create({ data: { name } });
}

export async function deleteProfession(name) {
  return await prisma.profession.delete({ where: { name } });
}

export async function clearScrapedLinks() {
  const deleted = await prisma.scrapedLink.deleteMany();
  return deleted.count;
}
