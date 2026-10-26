import { SignJWT } from "jose";
import { PrismaClient, RsvpStatus } from "@prisma/client";

const prisma = new PrismaClient();
const baseUrl = process.env.SMOKE_BASE_URL || "http://localhost:3000";
const runId = `audit-${Date.now()}`;
const key = new TextEncoder().encode(process.env.AUTH_SECRET);

async function sessionCookie(user: { id: string; name: string; role: "ADMIN" | "STAFF" }) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("5m").sign(key);
  return `bikinsaas_session=${token}`;
}
async function request(path: string, body: unknown, cookie?: string) {
  return fetch(`${baseUrl}${path}`, { method: "POST", headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body), redirect: "manual" });
}
async function expectStatus(response: Response, expected: number, label: string) {
  if (response.status !== expected) throw new Error(`${label}: expected ${expected}, got ${response.status}: ${await response.text()}`);
}

async function main() {
  const admin = await prisma.user.findFirstOrThrow({ where: { role: "ADMIN" } });
  const staff = await prisma.user.findFirstOrThrow({ where: { role: "STAFF" } });
  const [event, otherEvent] = await prisma.$transaction([
    prisma.event.create({ data: { slug: `${runId}-a`, title: "Audit Event A", groomName: "Audit", brideName: "A", eventDate: new Date(), venue: "Audit Venue", address: "Audit Address", createdById: admin.id } }),
    prisma.event.create({ data: { slug: `${runId}-b`, title: "Audit Event B", groomName: "Audit", brideName: "B", eventDate: new Date(), venue: "Audit Venue", address: "Audit Address", createdById: admin.id } }),
  ]);
  try {
    await prisma.eventMember.create({ data: { eventId: event.id, userId: staff.id } });
    const guest = await prisma.guest.create({ data: { eventId: event.id, name: "Guest Audit", rsvp: RsvpStatus.ATTENDING, qrToken: `${runId}-valid-token` } });
    const restrictedGuest = await prisma.guest.create({ data: { eventId: otherEvent.id, name: "Restricted Guest Audit", rsvp: RsvpStatus.ATTENDING, qrToken: `${runId}-restricted-token` } });
    const invitedGuest = await prisma.guest.create({ data: { eventId: event.id, name: "Invited Guest Audit", rsvp: RsvpStatus.PENDING, qrToken: `${runId}-invited-token` } });
    const adminCookie = await sessionCookie({ id: admin.id, name: admin.name, role: "ADMIN" });
    const staffCookie = await sessionCookie({ id: staff.id, name: staff.name, role: "STAFF" });

    await expectStatus(await request(`/api/rsvp/${event.slug}`, { name: "RSVP Audit", phone: "08123456789", status: "ATTENDING" }), 200, "RSVP attending");
    const personalRsvp = await request(`/api/rsvp/${event.slug}`, { name: invitedGuest.name, phone: "081298765432", status: "ATTENDING", guestToken: invitedGuest.qrToken });
    await expectStatus(personalRsvp, 200, "personal invitation RSVP");
    const personalData = await personalRsvp.json();
    if (personalData.invitationUrl !== `/invite/${event.slug}/guest/${invitedGuest.qrToken}`) throw new Error("personal invitation URL mismatch");
    const confirmedInvitation = await prisma.guest.findUniqueOrThrow({ where: { id: invitedGuest.id } });
    if (confirmedInvitation.rsvp !== RsvpStatus.ATTENDING) throw new Error("personal invitation RSVP did not persist");
    await expectStatus(await request("/api/checkin", { token: "not-valid" }, adminCookie), 400, "check-in invalid payload");
    await expectStatus(await request("/api/checkin", { eventId: event.id, token: `${runId}-unknown-token` }, adminCookie), 404, "check-in unknown QR");
    await expectStatus(await request("/api/checkin", { eventId: otherEvent.id, token: guest.qrToken }, adminCookie), 400, "check-in wrong event");
    await expectStatus(await request("/api/checkin", { eventId: otherEvent.id, token: restrictedGuest.qrToken }, staffCookie), 403, "staff event authorization");
    await expectStatus(await request("/api/checkin", { eventId: event.id, token: guest.qrToken }, staffCookie), 200, "staff valid check-in");
    await expectStatus(await request("/api/checkin", { eventId: event.id, token: guest.qrToken }, staffCookie), 409, "duplicate check-in");
    const checkinCount = await prisma.checkin.count({ where: { guestId: guest.id } });
    if (checkinCount !== 1) throw new Error(`check-in consistency: expected 1, got ${checkinCount}`);
    console.log("Smoke test passed: RSVP, event isolation, staff authorization, valid and duplicate QR check-in.");
  } finally {
    await prisma.event.deleteMany({ where: { slug: { startsWith: runId } } });
  }
}
main().finally(() => prisma.$disconnect());
