import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = new TextEncoder().encode(process.env.AUTH_SECRET || "development-secret-change-me-please-12345");
export type Session = { id: string; role: "ADMIN" | "STAFF"; name: string };
export async function setSession(session: Session) { const token = await new SignJWT(session).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key); (await cookies()).set("bikinsaas_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800 }); }
export async function getSession(): Promise<Session | null> { const token = (await cookies()).get("bikinsaas_session")?.value; if (!token) return null; try { return (await jwtVerify(token, key)).payload as unknown as Session; } catch { return null; } }
export async function clearSession() { (await cookies()).delete("bikinsaas_session"); }
