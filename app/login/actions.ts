"use server";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { setSession, clearSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

// Pembatas percobaan masuk: 8 kegagalan per 10 menit untuk kombinasi IP dan email, agar kata sandi tidak bisa ditebak berulang.
const failures = new Map<string, { count: number; reset: number }>();
const blocked = (key: string) => { const entry = failures.get(key); return Boolean(entry && entry.reset > Date.now() && entry.count >= 8); };
const fail = (key: string) => {
  const now = Date.now();
  const entry = failures.get(key);
  failures.set(key, !entry || entry.reset < now ? { count: 1, reset: now + 10 * 60_000 } : { ...entry, count: entry.count + 1 });
};

export async function login(_: { error: string }, form: FormData): Promise<{ error: string }> {
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Email atau kata sandi tidak valid." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `${ip}|${parsed.data.email}`;
  if (blocked(key)) return { error: "Terlalu banyak percobaan. Coba lagi dalam beberapa menit." };
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) { fail(key); return { error: "Email atau kata sandi tidak valid." }; }
  failures.delete(key);
  await setSession({ id: user.id, name: user.name, role: user.role });
  redirect("/dashboard");
}

export async function logout() { await clearSession(); redirect("/login"); }
