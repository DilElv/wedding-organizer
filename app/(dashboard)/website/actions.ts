"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { ensureJavieraProfile } from "@/lib/javiera";
import { saveMedia } from "@/lib/media";
import { isVideo, saveVideo } from "@/lib/video";
import { applyDiscount, formatRupiah, parseRupiah } from "@/lib/money";
import { URL_PATTERN, entities, profileSections, type EntityKey, type Field, type ProfileSectionKey } from "@/lib/cms";

type Row = Record<string, unknown>;
type Delegate = {
  create(args: { data: Row }): Promise<Row>;
  update(args: { where: { id: string }; data: Row }): Promise<Row>;
  delete(args: { where: { id: string } }): Promise<Row>;
  findUnique(args: { where: Row }): Promise<Row | null>;
  findMany(args: { where: Row; orderBy?: Row; select?: Row }): Promise<Row[]>;
  count(args: { where: Row }): Promise<number>;
  createMany(args: { data: Row[] }): Promise<unknown>;
};

const delegate = (key: EntityKey) => prisma[entities[key].model] as unknown as Delegate;

async function adminProfile() {
  const user = await requireSession();
  if (user.role !== "ADMIN") throw new Error("Hanya Admin yang dapat mengelola website.");
  return ensureJavieraProfile();
}

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/website", "layout");
}

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "item";

function entityKey(form: FormData): EntityKey {
  const key = String(form.get("entity") || "");
  if (!(key in entities)) throw new Error("Jenis data tidak dikenali.");
  return key as EntityKey;
}

function checkUrl(value: string, label: string) {
  if (value && !URL_PATTERN.test(value)) throw new Error(`${label}: tautan harus diawali https://`);
  return value;
}

// Membaca satu field dari form dan mengubahnya ke nilai siap simpan.
async function readField(form: FormData, field: Field, folder: string, existing?: unknown): Promise<unknown> {
  const raw = form.get(field.key);
  const label = field.label;
  switch (field.type) {
    case "bool":
      return raw === "on";
    case "number": {
      // Kosong berarti "tidak diisi" (null), bukan nol.
      if (raw === null || String(raw).trim() === "") return null;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) throw new Error(`${label} harus angka positif.`);
      return Math.min(Math.trunc(n), 2_000_000_000);
    }
    case "rupiah":
      return parseRupiah(raw);
    case "percent": {
      if (raw === null || String(raw).trim() === "") return null;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error(`${label} harus antara 0 dan 100.`);
      return Math.round(n) || null;
    }
    case "image": {
      const file = form.get(`${field.key}__file`);
      if (file instanceof File && file.size > 0) return saveMedia(file, folder, ["image"]);
      if (form.get(`${field.key}__clear`) === "on") return null;
      const url = checkUrl(String(raw ?? "").trim(), label);
      if (!url && field.required && !existing) throw new Error(`${label} wajib diisi.`);
      return url || (existing ?? null);
    }
    case "images": {
      const kept = String(raw ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => checkUrl(line, label));
      const files = form.getAll(`${field.key}__file`).filter((item): item is File => item instanceof File && item.size > 0);
      const uploaded = await Promise.all(files.slice(0, 30).map((file) => saveMedia(file, folder, ["image"])));
      return [...kept, ...uploaded];
    }
    case "lines": {
      const lines = String(raw ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      if (field.max && lines.join("\n").length > field.max) throw new Error(`${label} terlalu panjang.`);
      return lines;
    }
    case "benefitGroups": {
      let value: unknown;
      try { value = JSON.parse(String(raw ?? "[]")); } catch { throw new Error(`${label} tidak valid.`); }
      if (!Array.isArray(value) || value.length > 20) throw new Error(`${label}: maksimal 20 kategori.`);
      const groups = value.flatMap((entry) => {
        if (!entry || typeof entry !== "object") return [];
        const group = entry as { category?: unknown; items?: unknown };
        const category = String(group.category ?? "").trim().slice(0, 80);
        const items = Array.isArray(group.items) ? group.items.filter((item: unknown): item is string => typeof item === "string").map((item: string) => item.trim().slice(0, 160)).filter(Boolean).slice(0, 30) : [];
        if (!category && items.length === 0) return [];
        if (!category || items.length === 0) throw new Error("Isi nama kategori dan minimal satu manfaat.");
        return [{ category, items }];
      });
      if (JSON.stringify(groups).length > 12_000) throw new Error(`${label} terlalu panjang.`);
      return groups;
    }
    case "bundles": {
      let value: unknown;
      try { value = JSON.parse(String(raw ?? "[]")); } catch { throw new Error(`${label} tidak valid.`); }
      if (!Array.isArray(value) || value.length > 20) throw new Error(`${label}: maksimal 20 bundle.`);
      return value.flatMap((entry) => {
        if (!entry || typeof entry !== "object") return [];
        const bundle = entry as { name?: unknown; priceAmount?: unknown; discountPercent?: unknown; items?: unknown };
        const name = String(bundle.name ?? "").trim().slice(0, 100);
        const rawPrice = bundle.priceAmount == null || bundle.priceAmount === "" ? NaN : Number(bundle.priceAmount);
        const discountPercent = bundle.discountPercent == null || bundle.discountPercent === "" ? 0 : Number(bundle.discountPercent);
        const items = Array.isArray(bundle.items) ? bundle.items.filter((item: unknown): item is string => typeof item === "string").map((item: string) => item.trim().slice(0, 160)).filter(Boolean).slice(0, 30) : [];
        if (!name && !Number.isFinite(rawPrice) && items.length === 0) return [];
        if (!name || !Number.isSafeInteger(rawPrice) || rawPrice < 1 || rawPrice > 2_000_000_000) throw new Error("Setiap bundle harus memiliki nama dan harga yang valid.");
        if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100) throw new Error(`Diskon bundle ${name} harus antara 0 sampai 100%.`);
        if (items.length === 0) throw new Error(`Isi bundle ${name} minimal satu item.`);
        return [{ name, priceAmount: rawPrice, discountPercent, items }];
      });
    }
    default: {
      const value = String(raw ?? "").trim();
      if (!value) {
        if (field.required) throw new Error(`${label} wajib diisi.`);
        return null;
      }
      if (field.max && value.length > field.max) throw new Error(`${label} terlalu panjang (maks ${field.max} karakter).`);
      if (field.type === "url") {
        // Admin sering menempel kode <iframe> utuh dari Google Maps: ambil nilai src-nya saja.
        const src = value.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)?.[1];
        return checkUrl((src ?? value).replace(/&amp;/g, "&"), label);
      }
      if (field.type === "select" && !field.options?.some((option) => option.value === value)) throw new Error(`${label} tidak valid.`);
      return value;
    }
  }
}

async function readFields(form: FormData, fields: Field[], folder: string, existing: Row = {}) {
  const data: Row = {};
  for (const field of fields) data[field.key] = await readField(form, field, folder, existing[field.key]);
  return data;
}

function statsFromLines(lines: unknown) {
  if (!Array.isArray(lines)) return [];
  return lines.slice(0, 8).map((line) => {
    const [value, ...rest] = String(line).split("|");
    return { value: value.trim().slice(0, 20), label: rest.join("|").trim().slice(0, 60) };
  }).filter((item) => item.value && item.label);
}

export async function updateProfileSection(form: FormData) {
  const profile = await adminProfile();
  const section = String(form.get("section") || "") as ProfileSectionKey;
  const config = profileSections[section];
  if (!config) throw new Error("Bagian website tidak dikenali.");
  const current = (await prisma.companyProfile.findUniqueOrThrow({ where: { id: profile.id } })) as unknown as Row;
  const data = await readFields(form, config.fields, "javiera", current);
  if ("brandName" in data && !data.brandName) throw new Error("Nama brand wajib diisi.");
  if ("email" in data && data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) throw new Error("Email tidak valid.");
  if ("whatsappNumber" in data && data.whatsappNumber && !/^[0-9+()\-\s]{6,30}$/.test(String(data.whatsappNumber))) throw new Error("Nomor WhatsApp tidak valid.");
  for (const field of config.fields) {
    if (field.type === "lines" && field.key !== "stats") data[field.key] = (data[field.key] as string[]).join("\n") || null;
  }
  if ("stats" in data) data.stats = statsFromLines(data.stats);
  await prisma.companyProfile.update({ where: { id: profile.id }, data });
  refresh();
}

export async function saveEntity(form: FormData) {
  const profile = await adminProfile();
  const key = entityKey(form);
  const config = entities[key];
  const db = delegate(key);
  const id = String(form.get("id") || "");
  const folder = `javiera/${key}`;
  const existing = id ? await db.findUnique({ where: { id } }) : null;
  if (id && !existing) throw new Error("Data tidak ditemukan.");
  if (!id && config.noCreate) throw new Error("Data ini tidak bisa ditambah manual.");
  const data = await readFields(form, config.fields, folder, existing ?? {});
  if (config.published) data[config.published] = id ? form.get(config.published) === "on" : true;
  if (config.featured) data[config.featured] = form.get(config.featured) === "on";
  if (key === "packages") {
    // Harga angka adalah sumber utama; teks harga dan harga-dalam-juta untuk saran paket diturunkan darinya.
    const amount = typeof data.priceAmount === "number" ? data.priceAmount : null;
    data.price = amount ? formatRupiah(amount) : null;
    data.priceMin = amount ? Math.max(1, Math.round(applyDiscount(amount, data.discountPercent as number | null) / 1_000_000)) : null;
  }
  if (id) {
    await db.update({ where: { id }, data });
  } else {
    const sortOrder = await db.count({ where: { profileId: profile.id } });
    if (config.slug) {
      const base = slugify(String(data[config.titleKey] || "item"));
      let slug = base;
      for (let n = 2; await db.findUnique({ where: { profileId_slug: { profileId: profile.id, slug } } }); n++) slug = `${base}-${n}`;
      data.slug = slug;
    }
    await db.create({ data: { ...data, profileId: profile.id, sortOrder } });
  }
  refresh();
}

export async function deleteEntity(form: FormData) {
  await adminProfile();
  const key = entityKey(form);
  if (entities[key].noDelete) throw new Error("Data ini tidak bisa dihapus.");
  await delegate(key).delete({ where: { id: String(form.get("id") || "") } });
  refresh();
}

export async function toggleEntity(form: FormData) {
  await adminProfile();
  const key = entityKey(form);
  const config = entities[key];
  const flag = String(form.get("flag") || "");
  if (flag !== config.published && flag !== config.featured) throw new Error("Pengaturan tidak valid.");
  const id = String(form.get("id") || "");
  const row = await delegate(key).findUnique({ where: { id } });
  if (!row) throw new Error("Data tidak ditemukan.");
  await delegate(key).update({ where: { id }, data: { [flag]: !row[flag] } });
  refresh();
}

export async function moveEntity(form: FormData) {
  const profile = await adminProfile();
  const key = entityKey(form);
  const db = delegate(key);
  const id = String(form.get("id") || "");
  const direction = form.get("direction") === "up" ? -1 : 1;
  const rows = await db.findMany({ where: { profileId: profile.id }, orderBy: { sortOrder: "asc" }, select: { id: true } });
  const index = rows.findIndex((row) => row.id === id);
  const swap = index + direction;
  if (index < 0 || swap < 0 || swap >= rows.length) return;
  const order = rows.map((row) => String(row.id));
  [order[index], order[swap]] = [order[swap], order[index]];
  await prisma.$transaction(async (tx) => {
    const scoped = tx[entities[key].model] as unknown as Delegate;
    for (const [sortOrder, rowId] of order.entries()) await scoped.update({ where: { id: rowId }, data: { sortOrder } });
  });
  refresh();
}

export async function uploadGallery(form: FormData) {
  const profile = await adminProfile();
  const files = form.getAll("files").filter((item): item is File => item instanceof File && item.size > 0);
  if (!files.length) throw new Error("Pilih minimal satu foto atau video.");
  if (files.length > 30) throw new Error("Maksimal 30 file sekali unggah.");
  const category = String(form.get("category") || "").trim().slice(0, 60) || null;
  const albumId = String(form.get("albumId") || "") || null;
  const album = albumId ? await prisma.galleryAlbum.findFirst({ where: { id: albumId, profileId: profile.id } }) : null;
  if (albumId && !album) throw new Error("Album tidak ditemukan.");
  const count = await prisma.companyGalleryImage.count({ where: { profileId: profile.id } });

  // Foto diproses paralel (cepat); video satu per satu karena kompresi berat untuk CPU server.
  const images = files.filter((file) => !isVideo(file));
  const videos = files.filter(isVideo);
  const saved: { kind: "IMAGE" | "VIDEO"; imageUrl: string; posterUrl?: string | null; duration?: number | null }[] = [];
  for (const url of await Promise.all(images.map((file) => saveMedia(file, "javiera/gallery", ["image"])))) saved.push({ kind: "IMAGE", imageUrl: url });
  for (const file of videos) {
    const video = await saveVideo(file, "javiera/gallery");
    saved.push({ kind: "VIDEO", imageUrl: video.url, posterUrl: video.posterUrl, duration: video.duration });
  }

  await prisma.companyGalleryImage.createMany({
    data: saved.map((item, index) => ({
      profileId: profile.id, albumId: album?.id ?? null, category: category ?? album?.category ?? null,
      altText: album ? `${album.title}, Javiera Wedding` : "Karya Javiera Wedding", sortOrder: count + index, ...item,
    })),
  });
  // Album tanpa sampul memakai foto pertama yang diunggah.
  const firstImage = saved.find((item) => item.kind === "IMAGE")?.imageUrl ?? saved[0]?.posterUrl;
  if (album && !album.coverUrl && firstImage) await prisma.galleryAlbum.update({ where: { id: album.id }, data: { coverUrl: firstImage } });
  refresh();
}

export async function setLeadStatus(form: FormData) {
  await adminProfile();
  const status = String(form.get("status") || "");
  if (!["NEW", "CONTACTED", "CLOSED"].includes(status)) throw new Error("Status tidak valid.");
  await prisma.leadInquiry.update({ where: { id: String(form.get("id") || "") }, data: { status: status as "NEW" | "CONTACTED" | "CLOSED" } });
  revalidatePath("/website", "layout");
  revalidatePath("/dashboard");
}

export async function deleteLead(form: FormData) {
  await adminProfile();
  await prisma.leadInquiry.delete({ where: { id: String(form.get("id") || "") } });
  revalidatePath("/website", "layout");
  revalidatePath("/dashboard");
}
