"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSite, whatsappLink } from "@/lib/javiera";

export type LeadState = { ok: boolean; message: string; waUrl?: string | null };

const attempts = new Map<string, { count: number; reset: number }>();
function limited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) { attempts.set(key, { count: 1, reset: now + 10 * 60_000 }); return false; }
  entry.count += 1;
  return entry.count > 5;
}

const clean = (value: FormDataEntryValue | null, max: number) => String(value ?? "").trim().slice(0, max);

export async function submitLead(_previous: LeadState, form: FormData): Promise<LeadState> {
  // Kolom jebakan untuk bot: manusia tidak melihat dan tidak mengisinya.
  if (clean(form.get("website"), 50)) return { ok: true, message: "Terima kasih." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return { ok: false, message: "Terlalu banyak pengiriman. Coba lagi beberapa menit lagi atau chat langsung lewat WhatsApp." };

  const name = clean(form.get("name"), 100);
  const phone = clean(form.get("phone"), 30);
  const email = clean(form.get("email"), 254);
  if (name.length < 2) return { ok: false, message: "Nama wajib diisi." };
  if (!/^[0-9+()\-\s]{8,30}$/.test(phone)) return { ok: false, message: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Format email tidak valid." };

  const site = await getSite();
  const eventDate = clean(form.get("eventDate"), 40);
  const budget = clean(form.get("budget"), 60);
  const packageInterest = clean(form.get("packageInterest"), 100);
  const message = clean(form.get("message"), 1000);

  await prisma.leadInquiry.create({
    data: {
      profileId: site.id, name, phone, email: email || null, eventDate: eventDate || null, budget: budget || null,
      packageInterest: packageInterest || null, message: message || null, source: clean(form.get("source"), 60) || "kontak",
    },
  });
  revalidatePath("/website", "layout");
  revalidatePath("/dashboard");

  const lines = [`Halo ${site.brandName}, saya ${name}.`];
  if (eventDate) lines.push(`Rencana tanggal acara: ${eventDate}.`);
  if (packageInterest) lines.push(`Tertarik dengan paket ${packageInterest}.`);
  if (message) lines.push(message);
  return { ok: true, message: "Terima kasih, data Anda sudah kami terima. Tim kami akan menghubungi Anda lewat WhatsApp.", waUrl: whatsappLink(site.whatsappNumber, lines.join(" ")) };
}
