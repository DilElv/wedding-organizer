import { redirect } from "next/navigation";
import { getSession } from "./auth";
import { prisma } from "./prisma";
export async function requireSession() { const s = await getSession(); if (!s) redirect("/login"); return s; }
export async function canAccessEvent(userId: string, role: string, eventId: string) { return role === "ADMIN" || !!(await prisma.eventMember.findUnique({ where: { userId_eventId: { userId, eventId } } })); }
