"use server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSession, clearSession } from "@/lib/auth";
import { redirect } from "next/navigation";
export async function login(_: { error: string }, form: FormData): Promise<{ error: string }> { const email = String(form.get("email") || "").toLowerCase(); const password = String(form.get("password") || ""); const user = await prisma.user.findUnique({ where: { email } }); if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Email atau kata sandi tidak valid." }; await setSession({ id: user.id, name: user.name, role: user.role }); redirect("/dashboard"); }
export async function logout() { await clearSession(); redirect("/login"); }
