"use server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSession, clearSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { loginSchema } from "@/lib/validation";
export async function login(_: { error: string }, form: FormData): Promise<{ error: string }> { const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") }); if (!parsed.success) return { error: "Email atau kata sandi tidak valid." }; const user = await prisma.user.findUnique({ where: { email: parsed.data.email } }); if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return { error: "Email atau kata sandi tidak valid." }; await setSession({ id: user.id, name: user.name, role: user.role }); redirect("/dashboard"); }
export async function logout() { await clearSession(); redirect("/login"); }
