import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { PrismaClient } from "@prisma/client";

// Membuat atau memperbarui satu akun admin tanpa data contoh. Dipakai di produksi sebagai pengganti seed.
//   ADMIN_EMAIL=nama@email.com ADMIN_NAME="Nama" npx tsx scripts/create-admin.ts
// Kata sandi acak dicetak satu kali. Ganti segera lewat menu Akun saya.
const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Isi ADMIN_EMAIL dengan email yang valid.");
  const name = (process.env.ADMIN_NAME || "Admin").trim();
  const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString("base64url");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD minimal 10 karakter.");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({ where: { email }, update: { passwordHash, name, role: "ADMIN" }, create: { email, name, passwordHash, role: "ADMIN" } });
  console.log(`Admin siap: ${email}`);
  if (!process.env.ADMIN_PASSWORD) console.log(`Kata sandi sementara: ${password}`);
}

main().finally(() => prisma.$disconnect());
