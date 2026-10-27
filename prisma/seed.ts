import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

// Seeds only the operator accounts. Demo/test wedding projects are intentionally
// no longer created, so re-running the seed can never pollute production data.
async function main() {
  const hash = await bcrypt.hash("Admin123!", 12);
  await prisma.user.upsert({
    where: { email: "admin@bikinsaas.id" },
    update: {},
    create: { name: "Nadia Admin", email: "admin@bikinsaas.id", passwordHash: hash, role: Role.ADMIN },
  });
  await prisma.user.upsert({
    where: { email: "staff@bikinsaas.id" },
    update: {},
    create: { name: "Raka Staff", email: "staff@bikinsaas.id", passwordHash: hash, role: Role.STAFF },
  });
  console.log("Seed selesai: akun operator siap, tanpa proyek demo.");
}

main().finally(() => prisma.$disconnect());
