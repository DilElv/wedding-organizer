import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

// Seeds only the operator accounts. Demo/test wedding projects are intentionally
// no longer created, so re-running the seed can never pollute production data.
const ADMIN_EMAIL = "admin@javierawedding.com";
// Kata sandi tidak disimpan di repo: isi lewat env saat menjalankan seed.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const OLD_ADMIN_EMAIL = "admin@bikinsaas.id";

async function main() {
  if (ADMIN_PASSWORD.length < 10) throw new Error("Isi ADMIN_PASSWORD (minimal 10 karakter) saat menjalankan seed.");
  const hash = await bcrypt.hash("Admin123!", 12);
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  // Akun admin lama diganti email dan sandinya (bukan dibuat baru), jadi proyek dan riwayat miliknya tetap utuh.
  const [old, current] = await Promise.all([
    prisma.user.findUnique({ where: { email: OLD_ADMIN_EMAIL } }),
    prisma.user.findUnique({ where: { email: ADMIN_EMAIL } }),
  ]);
  if (old && !current) {
    await prisma.user.update({ where: { id: old.id }, data: { email: ADMIN_EMAIL, passwordHash: adminHash, name: "Admin Javiera", role: Role.ADMIN } });
  } else {
    await prisma.user.upsert({
      where: { email: ADMIN_EMAIL },
      update: { passwordHash: adminHash, role: Role.ADMIN },
      create: { name: "Admin Javiera", email: ADMIN_EMAIL, passwordHash: adminHash, role: Role.ADMIN },
    });
  }
  await prisma.user.upsert({
    where: { email: "staff@bikinsaas.id" },
    update: {},
    create: { name: "Raka Staff", email: "staff@bikinsaas.id", passwordHash: hash, role: Role.STAFF },
  });
  console.log("Seed selesai: akun operator siap, tanpa proyek demo.");
}

main().finally(() => prisma.$disconnect());
