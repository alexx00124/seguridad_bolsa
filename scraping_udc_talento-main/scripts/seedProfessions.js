import { PrismaClient } from "@prisma/client";
import professions from "../data/professions.js";
const prisma = new PrismaClient();

async function seedProfessions() {
  for (const name of professions) {
    await prisma.profession.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log("✅ Profesiones insertadas correctamente");
  await prisma.$disconnect();
}

seedProfessions();