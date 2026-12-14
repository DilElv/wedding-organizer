"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canAccessEvent, requireSession } from "@/lib/access";
import { saveMedia } from "@/lib/media";
import { autoFlexChoices } from "@/components/invitation/auto-flex/catalog";
import { AUTO_FLEX_THEMES } from "@/components/invitation/auto-flex/themes";
import { AR_RUM, autoFlexSections } from "@/components/invitation/auto-flex/engine";
import { resolveDesign } from "@/components/invitation/resolve";

export type SetupResult = { ok: boolean; message?: string };

const nameSchema = z.string().trim().min(3, "Nama proyek minimal 3 karakter.").max(120, "Nama proyek maksimal 120 karakter.");
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "proyek";
const sectionRows = () => autoFlexSections().map((section, sortOrder) => ({ type: section.type, variant: section.variant, sortOrder, isVisible: true, content: section.content as Prisma.InputJsonValue, style: section.style as unknown as Prisma.InputJsonValue }));

/** Tahap 1: proyek langsung tersimpan sebagai draft agar progres tidak hilang. */
export async function createDraftProject(_: SetupResult, form: FormData): Promise<SetupResult> {
  const user = await requireSession();
  if (user.role !== "ADMIN") return { ok: false, message: "Hanya admin yang dapat membuat proyek." };
  const parsed = nameSchema.safeParse(form.get("title"));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };
  const theme = AUTO_FLEX_THEMES.BLUSH_BLOSSOM;
  const event = await prisma.event.create({
    data: {
      title: parsed.data, slug: `${slugify(parsed.data)}-${crypto.randomUUID().slice(0, 8)}`,
      // Data mempelai diisi di tahap 3; draft memakai nilai kosong dan tidak tayang.
      groomName: "", brideName: "", venue: "", address: "", eventDate: new Date(Date.now() + 180 * 864e5),
      template: theme.key, design: theme.design as unknown as Prisma.InputJsonValue, quote: AR_RUM, quoteSource: "QS. Ar-Rum: 21",
      isPublished: false, setupStep: 2, createdById: user.id, sections: { create: sectionRows() },
    },
    select: { id: true },
  });
  revalidatePath("/events");
  redirect(`/setup/${event.id}`);
}

async function guard(eventId: string) {
  const user = await requireSession();
  if (!eventId || !(await canAccessEvent(user.id, user.role, eventId))) throw new Error("Anda tidak punya akses ke proyek ini.");
}

export async function renameProject(form: FormData): Promise<SetupResult> {
  try {
    const eventId = String(form.get("eventId") || "");
    await guard(eventId);
    const parsed = nameSchema.safeParse(form.get("title"));
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };
    await prisma.event.update({ where: { id: eventId }, data: { title: parsed.data } });
    revalidatePath("/events"); revalidatePath(`/events/${eventId}`, "layout");
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Nama proyek gagal disimpan." };
  }
}

/** Tahap 2: template + kustomisasi ringan (warna, font, musik, tampilan, animasi). */
export async function saveSetupDesign(form: FormData): Promise<SetupResult> {
  try {
    const eventId = String(form.get("eventId") || "");
    await guard(eventId);
    let raw: unknown;
    try { raw = JSON.parse(String(form.get("design") || "{}")); } catch { throw new Error("Data desain tidak valid."); }
    const existing = await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { template: true, setupStep: true, musicUrl: true, slug: true } });
    const template = z.enum(autoFlexChoices(existing.template)).parse(form.get("template"));
    const design = resolveDesign(template, raw);
    const music = form.get("musicFile");
    const musicUrl = music instanceof File && music.size > 0
      ? await saveMedia(music, `autoflex-${crypto.randomUUID().slice(0, 12)}`, ["audio"])
      : form.get("clearMusic") === "on" ? null : existing.musicUrl;
    const musicTitle = z.string().trim().max(120, "Judul musik maksimal 120 karakter.").parse(String(form.get("musicTitle") || ""));
    await prisma.$transaction(async (tx) => {
      if (existing.template !== template) {
        await tx.eventSection.deleteMany({ where: { eventId } });
        await tx.eventSection.createMany({ data: sectionRows().map((row) => ({ ...row, eventId })) });
      }
      await tx.event.update({
        where: { id: eventId },
        // Ganti template = kanvas Studio lama (milik template sebelumnya) dilepas, agar undangan selalu mengikuti template terpilih.
        data: { template, design: design as unknown as Prisma.InputJsonValue, musicUrl, musicTitle: musicTitle || null, ...(existing.setupStep > 0 ? { setupStep: 3 } : {}), ...(existing.template !== template ? { canvas: Prisma.DbNull, canvasDraft: Prisma.DbNull } : {}) },
      });
    });
    revalidatePath(`/events/${eventId}`, "layout"); revalidatePath(`/invite/${existing.slug}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof z.ZodError ? error.issues[0]?.message : error instanceof Error ? error.message : "Desain gagal disimpan." };
  }
}
