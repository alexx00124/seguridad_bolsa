import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const role = await prisma.role.upsert({
    where: { name: "usuario" },
    update: {},
    create: { name: "usuario" }
  });

  console.log("Rol creado o existente:", role);
}

main()
  .catch(err => {
    console.error("Error ejecutando seed:", err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
