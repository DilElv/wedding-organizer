"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSite, packageBenefits, whatsappLink } from "@/lib/javiera";
import { suggestPackages } from "@/lib/package-match";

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
const positiveInt = (value: FormDataEntryValue | null, max: number) => {
  const n = Math.trunc(Number(String(value ?? "").replace(/[^0-9.]/g, "")));
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : null;
};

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
  const needs = form.getAll("needs").map((value) => clean(value, 60)).filter(Boolean).slice(0, 12);
  const note = clean(form.get("message"), 1000);
  const guestCount = positiveInt(form.get("guestCount"), 100_000);
  const guests = clean(form.get("guests"), 40) || (guestCount ? `${guestCount.toLocaleString("id-ID")} orang` : "");
  const budgetJuta = positiveInt(form.get("budgetJuta"), 1_000_000);

  // Saran paket dihitung ulang di server dari data paket terbaru, bukan dipercaya dari browser.
  const suggestions = budgetJuta
    ? suggestPackages(site.packages.map((p) => ({ slug: p.slug, title: p.title, price: p.price, priceMin: p.priceMin, capacity: p.capacity, benefits: packageBenefits(p.benefits) })), { budget: budgetJuta, guests: guestCount, needs })
    : [];
  const suggested = suggestions.map((s) => s.pkg.title).join(", ");
  const message = [guests && !guestCount ? `Perkiraan tamu: ${guests}` : "", note].filter(Boolean).join("\n");

  await prisma.leadInquiry.create({
    data: {
      profileId: site.id, name, phone, email: email || null, eventDate: eventDate || null, budget: budget || null,
      packageInterest: packageInterest || null, guestCount, needs, suggested: suggested || null,
      message: message || null, source: clean(form.get("source"), 60) || "kontak",
    },
  });
  revalidatePath("/website", "layout");
  revalidatePath("/dashboard");

  const dateLabel = /^\d{4}-\d{2}-\d{2}$/.test(eventDate)
    ? new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(`${eventDate}T00:00:00`))
    : eventDate;
  const lines = [`Halo ${site.brandName}, saya ${name}. Saya ingin konsultasi pernikahan.`, ""];
  if (dateLabel) lines.push(`Rencana tanggal: ${dateLabel}`);
  if (guests) lines.push(`Perkiraan tamu: ${guests}`);
  if (budget) lines.push(`Perkiraan anggaran: ${budget}`);
  if (packageInterest) lines.push(`Paket yang diminati: ${packageInterest}`);
  else if (suggested) lines.push(`Saran paket dari website: ${suggested}`);
  if (needs.length) lines.push(`Kebutuhan: ${needs.join(", ")}`);
  if (note) lines.push("", note);
  return { ok: true, message: "Data Anda sudah kami terima. Kami arahkan Anda ke WhatsApp admin untuk melanjutkan.", waUrl: whatsappLink(site.whatsappNumber, lines.join("\n").trim()) };
}
