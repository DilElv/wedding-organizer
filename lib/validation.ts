import { z } from "zod";

const requiredText = (label: string, max = 160) => z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} terlalu panjang.`);

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid.").max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(256),
});

export const rsvpSchema = z.object({
  name: requiredText("Nama", 100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor telepon tidak valid.").optional(),
  status: z.enum(["ATTENDING", "DECLINED"]),
});

export const checkinSchema = z.object({
  eventId: z.string().cuid(),
  token: z.string().trim().min(12).max(128).regex(/^[A-Za-z0-9_-]+$/, "Format QR tidak valid."),
});

export const eventSchema = z.object({
  title: requiredText("Judul event", 160),
  groomName: requiredText("Nama mempelai pria", 100),
  brideName: requiredText("Nama mempelai wanita", 100),
  eventDate: z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Tanggal acara tidak valid."),
  venue: requiredText("Venue", 160),
  address: requiredText("Alamat", 500),
  template: z.enum(["EMERALD", "ROMANTIC", "MIDNIGHT", "MINANG"]).default("EMERALD"),
});

export const staffSchema = z.object({
  name: requiredText("Nama", 100),
  email: z.string().trim().email("Email tidak valid.").max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(256),
  eventId: z.string().cuid(),
});

export const guestSchema = z.object({
  eventId: z.string().cuid(),
  name: requiredText("Nama tamu", 100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor telepon tidak valid.").optional(),
  category: z.string().trim().max(60).optional(),
  pax: z.coerce.number().int().min(1).max(20).default(1),
});

export const guestUpdateSchema = z.object({
  guestId: z.string().cuid(),
  name: requiredText("Nama tamu", 100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, "Nomor telepon tidak valid.").optional(),
});
