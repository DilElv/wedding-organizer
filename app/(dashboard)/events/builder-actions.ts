"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { saveMedia } from "@/lib/media";
import type { Design, SectionData, TemplateKey } from "@/components/invitation/design";
import { PRESETS } from "@/components/invitation/presets";
import { resolveDesign, resolveSections, resolveDraft, sanitizeSections, switchTemplate } from "@/components/invitation/resolve";

async function admin() {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya admin yang dapat mengubah undangan.");
}

function refresh(eventId: string, slug: string) {
  revalidatePath(`/invite/${slug}`);
  revalidatePath(`/events/${eventId}`, "layout");
}

export type BuilderState = { design: Design; sections: SectionData[] };
export type SaveResult = { ok: boolean; message?: string; at?: string };

// Menyimpan seluruh desain dan susunan bagian sekaligus, sehingga urutan, tambah, hapus, dan ubah selalu konsisten.
export async function saveInvitation(eventId: string, template: string, designInput: unknown, sectionsInput: unknown, publish = false): Promise<SaveResult> {
  try {
    await admin();
    if (!Object.hasOwn(PRESETS, template)) throw new Error("Template tidak dikenal.");
    const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true } });
    if (!event) throw new Error("Proyek tidak ditemukan.");
    const design = resolveDesign(template, designInput);
    if (!Array.isArray(sectionsInput) || sectionsInput.length > 40) throw new Error("Maksimal 40 bagian.");
    const sections = sanitizeSections(sectionsInput);
    if (sections.length > 40) throw new Error("Maksimal 40 bagian.");
    if (!publish) {
      await prisma.event.update({ where: { id: eventId }, data: { invitationDraft: { template, design, sections } as unknown as Prisma.InputJsonValue } });
      return { ok: true, at: new Date().toISOString() };
    }
    await prisma.$transaction(async (tx) => {
      await tx.event.update({ where: { id: eventId }, data: { template: template as TemplateKey, design: design as unknown as Prisma.InputJsonValue, invitationDraft: Prisma.DbNull } });
      const existing = await tx.eventSection.findMany({ where: { eventId }, select: { id: true } });
      const keep = new Set(sections.map((s) => s.id));
      const stale = existing.filter((row) => !keep.has(row.id)).map((row) => row.id);
      if (stale.length) await tx.eventSection.deleteMany({ where: { eventId, id: { in: stale } } });
      const have = new Set(existing.map((row) => row.id));
      for (const [sortOrder, s] of sections.entries()) {
        const data = { type: s.type, variant: s.variant, isVisible: s.visible, sortOrder, content: s.content as Prisma.InputJsonValue, style: s.style as unknown as Prisma.InputJsonValue };
        if (have.has(s.id)) await tx.eventSection.update({ where: { id: s.id }, data });
        else await tx.eventSection.create({ data: { id: s.id, eventId, ...data } });
      }
    });
    refresh(eventId, event.slug);
    return { ok: true, at: new Date().toISOString() };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan." };
  }
}

// Mengganti desain dan tata letak sambil mempertahankan konten dan bagian tambahan.
export async function applyPreset(eventId: string, key: string): Promise<{ ok: boolean; message?: string; state?: BuilderState }> {
  try {
    await admin();
    if (!Object.hasOwn(PRESETS, key)) throw new Error("Template tidak dikenal.");
    const preset = PRESETS[key as TemplateKey];
    const event = await prisma.event.findUnique({ where: { id: eventId }, select: { slug: true, template: true, invitationDraft: true } });
    if (!event) throw new Error("Proyek tidak ditemukan.");
    let sections: SectionData[] = [];
    await prisma.$transaction(async (tx) => {
      const rows = await tx.eventSection.findMany({ where: { eventId }, orderBy: { sortOrder: "asc" } });
      const remaining = resolveDraft(event.invitationDraft)?.sections ?? (rows.length ? resolveSections(event.template, rows) : []);
      sections = switchTemplate(preset.key, remaining);
      if (sections.length > 40) throw new Error("Template ini melebihi batas 40 bagian. Kurangi bagian terlebih dahulu.");
      await tx.event.update({ where: { id: eventId }, data: { invitationDraft: { template: preset.key, design: preset.design, sections } as unknown as Prisma.InputJsonValue } });
    });
    refresh(eventId, event.slug);
    return { ok: true, state: { design: preset.design, sections } };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal mengganti template." };
  }
}

// Menyembunyikan atau memulihkan template dari galeri. Proyek yang sudah memakai template tetap aman.
export async function setTemplateVisibility(key: string, hidden: boolean): Promise<{ ok: boolean; message?: string; hidden?: string[] }> {
  try {
    await admin();
    if (!Object.hasOwn(PRESETS, key)) throw new Error("Template tidak dikenal.");
    const slug = "javiera-wedding";
    const profile = await prisma.companyProfile.upsert({ where: { slug }, update: {}, create: { slug }, select: { hiddenTemplates: true } });
    const next = new Set(profile.hiddenTemplates);
    if (hidden) next.add(key); else next.delete(key);
    const updated = await prisma.companyProfile.update({ where: { slug }, data: { hiddenTemplates: [...next] }, select: { hiddenTemplates: true } });
    revalidatePath("/events", "layout");
    return { ok: true, hidden: updated.hiddenTemplates };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal mengubah galeri template." };
  }
}

export async function uploadInviteImage(eventId: string, form: FormData): Promise<{ ok: boolean; url?: string; message?: string }> {
  try {
    await admin();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Pilih gambar terlebih dahulu.");
    const exists = await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } });
    if (!exists) throw new Error("Proyek tidak ditemukan.");
    return { ok: true, url: await saveMedia(file, `events/${eventId.slice(-8)}`, ["image"]) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unggah gagal." };
  }
}
