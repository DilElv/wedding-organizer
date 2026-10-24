import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
function getKey() {
 const secret = process.env.AUTH_SECRET;
 if (!secret || secret.length < 32 || secret.includes("change-this")) throw new Error("AUTH_SECRET harus diatur dengan nilai acak minimal 32 karakter.");
 return new TextEncoder().encode(secret);
}
export type Session = { id: string; role: "ADMIN" | "STAFF"; name: string };
function shouldSecureCookie() { const appUrl = process.env.NEXT_PUBLIC_APP_URL; return appUrl ? appUrl.startsWith("https://") : process.env.NODE_ENV === "production"; }
export async function setSession(session: Session) { const token = await new SignJWT(session).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(getKey()); (await cookies()).set("bikinsaas_session", token, { httpOnly: true, sameSite: "lax", secure: shouldSecureCookie(), path: "/", maxAge: 604800, priority: "high" }); }
export async function getSession(): Promise<Session | null> { const token = (await cookies()).get("bikinsaas_session")?.value; if (!token) return null; try { return (await jwtVerify(token, getKey())).payload as unknown as Session; } catch { return null; } }
export async function clearSession() { (await cookies()).delete("bikinsaas_session"); }
