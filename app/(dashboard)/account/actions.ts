"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";

export async function changePassword(form: FormData) {
  const session = await requireSession();
  const current = String(form.get("current") || "");
  const next = String(form.get("next") || "");
  const confirm = String(form.get("confirm") || "");
  if (next.length < 10) throw new Error("Kata sandi baru minimal 10 karakter.");
  if (next !== confirm) throw new Error("Konfirmasi kata sandi tidak sama.");
  if (next === current) throw new Error("Kata sandi baru harus berbeda dari yang lama.");
  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) throw new Error("Kata sandi saat ini salah.");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
}
