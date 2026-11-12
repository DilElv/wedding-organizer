import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

// Mengganti email dan kata sandi akun admin yang sudah ada, tanpa membuat akun baru,
// sehingga proyek, tamu, dan riwayat milik akun itu tetap utuh. Jalankan sekali di server:
//   NEW_PASSWORD=... npx tsx scripts/rename-admin.ts
// Opsional: OLD_EMAIL=lama@email.com NEW_EMAIL=baru@email.com. Kata sandi sengaja tidak disimpan di repo.
const prisma = new PrismaClient();

async function main() {
  const oldEmail = (process.env.OLD_EMAIL || "admin@bikinsaas.id").trim().toLowerCase();
  const newEmail = (process.env.NEW_EMAIL || "admin@javierawedding.com").trim().toLowerCase();
  const password = process.env.NEW_PASSWORD || "";
  if (password.length < 10) throw new Error("NEW_PASSWORD minimal 10 karakter.");
  const passwordHash = await bcrypt.hash(password, 12);

  const [old, target] = await Promise.all([
    prisma.user.findUnique({ where: { email: oldEmail } }),
    prisma.user.findUnique({ where: { email: newEmail } }),
  ]);
  if (target) {
    await prisma.user.update({ where: { id: target.id }, data: { passwordHash, role: "ADMIN" } });
    console.log(`Akun ${newEmail} sudah ada: kata sandi diperbarui.${old ? ` Akun lama ${oldEmail} dibiarkan.` : ""}`);
  } else if (old) {
    await prisma.user.update({ where: { id: old.id }, data: { email: newEmail, passwordHash, role: "ADMIN" } });
    console.log(`Akun ${oldEmail} diganti menjadi ${newEmail}. Silakan login dengan email dan kata sandi baru.`);
  } else {
    throw new Error(`Akun ${oldEmail} tidak ditemukan. Pakai scripts/create-admin.ts untuk membuat admin baru.`);
  }
}

main().finally(() => prisma.$disconnect());
