import type { Field } from "@/lib/cms";
import type { SectionType } from "./design";

export type SectionDef = {
  type: SectionType;
  label: string;
  description: string;
  icon: string;
  variants: { value: string; label: string; hint: string }[];
  fields: Field[];
  defaults: Record<string, string | boolean | number | null>;
  once?: boolean;
};

const t = (key: string, label: string, extra: Partial<Field> = {}): Field => ({ key, label, type: "text", max: 160, ...extra });
const ta = (key: string, label: string, extra: Partial<Field> = {}): Field => ({ key, label, type: "textarea", max: 800, wide: true, ...extra });
const img = (key: string, label: string, hint?: string): Field => ({ key, label, type: "image", hint, wide: true });
const link = (key: string, label: string, placeholder: string): Field => ({ key, label, type: "text", max: 300, placeholder });

export const SECTION_DEFS: Record<SectionType, SectionDef> = {
  cover: {
    type: "cover", label: "Sampul", icon: "BookOpen", once: true,
    description: "Layar pertama dengan tombol Buka Undangan.",
    variants: [{ value: "full", label: "Foto penuh", hint: "Foto memenuhi layar" }, { value: "arch", label: "Lengkung", hint: "Foto dalam bingkai lengkung" }, { value: "split", label: "Terbagi", hint: "Foto dan teks berdampingan" }, { value: "frame", label: "Bingkai", hint: "Teks di tengah bingkai hias" }, { value: "celestial", label: "Bulan purnama", hint: "Foto dalam lingkaran bulan berorbit" }, { value: "bloom", label: "Gapura bunga", hint: "Foto lengkung dikelilingi peony" }, { value: "javanese", label: "Gebyok Jawa", hint: "Bingkai gebyok dengan gunungan" }, { value: "deco", label: "Art deco", hint: "Bingkai oktagon dan kipas sinar" }, { value: "minang", label: "Minangkabau", hint: "Gonjong Rumah Gadang dan songket" }, { value: "jawa", label: "Jawa", hint: "Pintu gebyok yang membuka" }, { value: "sunda", label: "Sunda", hint: "Siger dan taman melati" }, { value: "betawi", label: "Betawi", hint: "Gigi balang dan rumah kebaya" }, { value: "bali", label: "Bali", hint: "Gapura candi bentar" }, { value: "bugis", label: "Bugis", hint: "Geometri sulapa eppa" }],
    fields: [t("kicker", "Teks pembuka", { placeholder: "The Wedding Of" }), t("openLabel", "Tulisan tombol", { max: 40 }), { key: "showGuest", label: "Tampilkan nama tamu", type: "bool" }, img("image", "Foto sampul", "Kosongkan untuk memakai foto sampul dari Data acara.")],
    defaults: { kicker: "The Wedding Of", openLabel: "Buka Undangan", showGuest: true, image: null },
  },
  intro: {
    type: "intro", label: "Pembuka & profil", icon: "Hand", once: true,
    description: "Salam, doa, dan profil kedua mempelai dalam satu bagian utama.",
    variants: [
      { value: "side", label: "Berdampingan", hint: "Profil dua kolom" },
      { value: "stack", label: "Bertumpuk", hint: "Profil bergantian" },
      { value: "arch", label: "Lengkung", hint: "Foto dalam lengkung" },
      { value: "heritage", label: "Warisan", hint: "Potret dengan bingkai budaya" },
      { value: "center", label: "Tengah", hint: "Profil klasik" },
      { value: "editorial", label: "Editorial", hint: "Tipografi editorial" },
    ],
    fields: [
      t("greetingTitle", "Salam pembuka", { max: 100 }), t("greetingHeading", "Sapaan", { max: 120 }),
      ta("greetingText", "Pesan pembuka", { max: 800 }), ta("quoteText", "Kutipan / doa", { max: 800 }),
      t("quoteSource", "Sumber kutipan", { max: 160 }), t("coupleKicker", "Teks kecil profil", { max: 80 }),
      t("coupleTitle", "Judul profil", { max: 120 }),
      { key: "greetingVariant", label: "Tata letak salam", type: "select", options: [{ value: "center", label: "Tengah" }, { value: "editorial", label: "Editorial" }] },
      { key: "quoteVariant", label: "Tata letak kutipan", type: "select", options: [{ value: "card", label: "Kartu" }, { value: "big", label: "Besar" }] },
    ],
    defaults: {
      greetingTitle: "Assalamualaikum Wr. Wb.", greetingHeading: "Dengan penuh kebahagiaan",
      greetingText: "Dengan memohon rahmat dan ridha Tuhan, kami mengundang Anda untuk hadir di hari istimewa kami.",
      quoteText: "", quoteSource: "", coupleKicker: "Bride & Groom", coupleTitle: "Dua hati, satu tujuan", greetingVariant: "center", quoteVariant: "card",
    },
  },
  greeting: {
    type: "greeting", label: "Sapaan", icon: "Hand",
    description: "Salam pembuka dan pesan untuk tamu.",
    variants: [{ value: "center", label: "Tengah", hint: "Teks di tengah" }, { value: "editorial", label: "Editorial", hint: "Judul besar rata kiri" }],
    fields: [t("title", "Salam"), t("heading", "Sapaan nama tamu", { hint: "Gunakan {nama} untuk nama tamu." }), ta("text", "Pesan pembuka", { hint: "Kosongkan untuk memakai pesan dari Data acara. Gunakan {nama} untuk nama tamu." })],
    defaults: { title: "Assalamualaikum Wr. Wb.", heading: "Halo, {nama}", text: "" },
  },
  quote: {
    type: "quote", label: "Ayat / Kutipan", icon: "Quote",
    description: "Ayat, doa, atau kutipan pilihan.",
    variants: [{ value: "card", label: "Kartu", hint: "Kutipan dalam kartu" }, { value: "big", label: "Besar", hint: "Kutipan memenuhi lebar" }],
    fields: [ta("text", "Kutipan", { hint: "Kosongkan untuk memakai kutipan dari Data acara." }), t("source", "Sumber")],
    defaults: { text: "", source: "" },
  },
  couple: {
    type: "couple", label: "Mempelai", icon: "Users",
    description: "Foto dan nama kedua mempelai beserta orang tua.",
    variants: [{ value: "side", label: "Berdampingan", hint: "Dua kolom dengan &" }, { value: "stack", label: "Bertumpuk", hint: "Foto besar bergantian" }, { value: "arch", label: "Lengkung", hint: "Foto dalam lengkung" }, { value: "heritage", label: "Warisan", hint: "Potret besar dengan bingkai budaya" }],
    fields: [t("kicker", "Teks kecil", { placeholder: "Bride & Groom" }), t("title", "Judul")],
    defaults: { kicker: "Bride & Groom", title: "Dua hati, satu tujuan" },
  },
  countdown: {
    type: "countdown", label: "Hitung mundur", icon: "Timer",
    description: "Menuju hari bahagia.",
    variants: [{ value: "boxes", label: "Kotak", hint: "Empat kotak angka" }, { value: "line", label: "Garis", hint: "Angka besar sebaris" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), { key: "showDate", label: "Tampilkan tanggal", type: "bool" }],
    defaults: { kicker: "Menuju hari bahagia", title: "Hitung Mundur", showDate: true },
  },
  event: {
    type: "event", label: "Rangkaian acara", icon: "CalendarDays",
    description: "Waktu akad dan resepsi, plus acara tambahan.",
    variants: [{ value: "cards", label: "Kartu", hint: "Kartu berdampingan" }, { value: "timeline", label: "Garis waktu", hint: "Berurutan vertikal" }, { value: "list", label: "Daftar", hint: "Baris sederhana" }, { value: "heritage", label: "Warisan", hint: "Kartu editorial dengan aksen budaya" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), t("akadTitle", "Nama acara pertama", { max: 40 }), t("receptionTitle", "Nama acara kedua", { max: 40 }), ta("extra", "Acara tambahan", { type: "lines", max: 600, hint: "Satu per baris, format: Nama acara | Jam. Contoh: Ngunduh Mantu | 19.00" }), { key: "showCalendar", label: "Tombol Simpan Kalender", type: "bool" }],
    defaults: { kicker: "Save the date", title: "Rangkaian Acara", akadTitle: "Akad Nikah", receptionTitle: "Resepsi", extra: "", showCalendar: true },
  },
  location: {
    type: "location", label: "Lokasi", icon: "MapPin",
    description: "Alamat, tombol Google Maps, dan peta.",
    variants: [{ value: "card", label: "Kartu", hint: "Alamat dalam kartu" }, { value: "banner", label: "Spanduk", hint: "Lebar penuh, gelap" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("note", "Catatan lokasi", { max: 300, hint: "Misalnya petunjuk parkir." }), t("mapsLabel", "Teks tombol peta", { max: 40 }), { key: "showMap", label: "Tampilkan peta Google Maps", type: "bool" }, { key: "embedUrl", label: "Tautan embed peta (opsional)", type: "url", max: 1500, hint: "Kosongkan: peta dibuat otomatis dari Tautan Google Maps atau alamat di Data acara. Bisa juga tempel src dari Google Maps, Bagikan, Sematkan peta.", wide: true }],
    defaults: { kicker: "Lokasi acara", title: "Tempat & Waktu", note: "", mapsLabel: "Buka Google Maps", showMap: true, embedUrl: "" },
  },
  story: {
    type: "story", label: "Kisah cinta", icon: "Heart",
    description: "Perjalanan kalian dari Data acara.",
    variants: [{ value: "timeline", label: "Garis waktu", hint: "Kiri kanan bergantian" }, { value: "cards", label: "Kartu", hint: "Kartu bernomor" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul")],
    defaults: { kicker: "Our love story", title: "Perjalanan kami" },
  },
  gallery: {
    type: "gallery", label: "Galeri foto", icon: "Images",
    description: "Foto dari Data acara.",
    variants: [{ value: "grid", label: "Kisi", hint: "Kotak rapi" }, { value: "masonry", label: "Mozaik", hint: "Tinggi tak seragam" }, { value: "slider", label: "Geser", hint: "Geser ke samping" }, { value: "editorial", label: "Editorial", hint: "Satu foto utama dan komposisi asimetris" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul")],
    defaults: { kicker: "Our moments", title: "Galeri Foto" },
  },
  video: {
    type: "video", label: "Video", icon: "Video",
    description: "Video prewedding dari Data acara.",
    variants: [{ value: "a", label: "Standar", hint: "Video dalam bingkai" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul")],
    defaults: { kicker: "Prewedding film", title: "Video Kami" },
  },
  livestream: {
    type: "livestream", label: "Live streaming", icon: "Radio",
    description: "Tombol tautan siaran langsung.",
    variants: [{ value: "a", label: "Standar", hint: "Kartu dengan tombol" }],
    fields: [t("title", "Judul"), ta("text", "Keterangan", { max: 300 }), t("label", "Tulisan tombol", { max: 40 })],
    defaults: { title: "Saksikan secara langsung", text: "Bagi yang berhalangan hadir, silakan menyaksikan lewat siaran langsung.", label: "Tonton Live" },
  },
  rsvp: {
    type: "rsvp", label: "RSVP", icon: "Send",
    description: "Konfirmasi kehadiran dan QR check-in.",
    variants: [{ value: "card", label: "Kartu", hint: "Formulir dalam kartu" }, { value: "plain", label: "Polos", hint: "Tanpa kartu" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("description", "Keterangan", { max: 300 })],
    defaults: { kicker: "Konfirmasi kehadiran", title: "RSVP", description: "Bantu kami mempersiapkan tempat terbaik untuk Anda." },
  },
  wishes: {
    type: "wishes", label: "Ucapan & doa", icon: "MessageCircleHeart",
    description: "Tamu menulis ucapan, tampil di undangan.",
    variants: [{ value: "a", label: "Standar", hint: "Formulir dan daftar ucapan" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("description", "Keterangan", { max: 300 })],
    defaults: { kicker: "Wedding wish", title: "Ucapan & Doa", description: "Tuliskan doa dan harapan terbaik Anda untuk kami." },
  },
  gift: {
    type: "gift", label: "Amplop digital", icon: "Gift",
    description: "Rekening dan e-wallet dari Data acara.",
    variants: [{ value: "cards", label: "Kartu", hint: "Kartu per rekening" }, { value: "compact", label: "Ringkas", hint: "Baris per rekening" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("text", "Pengantar", { max: 400 })],
    defaults: { kicker: "Wedding gift", title: "Amplop Digital", text: "Doa dan kehadiran Anda adalah hadiah terindah. Bagi yang ingin memberi tanda kasih, dapat melalui:" },
  },
  contact: {
    type: "contact", label: "Kontak & sosial media", icon: "Phone",
    description: "Nomor telepon, WhatsApp, email, dan media sosial.",
    variants: [{ value: "pills", label: "Tombol", hint: "Deretan tombol" }, { value: "list", label: "Daftar", hint: "Baris dengan ikon" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("text", "Keterangan", { max: 300 }), link("phone", "Telepon", "0812 3456 7890"), link("whatsapp", "WhatsApp", "0812 3456 7890"), link("email", "Email", "nama@email.com"), link("instagram", "Instagram", "https://instagram.com/nama"), link("tiktok", "TikTok", "https://tiktok.com/@nama"), link("facebook", "Facebook", "https://facebook.com/nama"), link("youtube", "YouTube", "https://youtube.com/@nama"), link("website", "Website", "https://")],
    defaults: { kicker: "Hubungi kami", title: "Kontak", text: "", phone: "", whatsapp: "", email: "", instagram: "", tiktok: "", facebook: "", youtube: "", website: "" },
  },
  closing: {
    type: "closing", label: "Penutup", icon: "Sparkles", once: true,
    description: "Ucapan terima kasih dan tanda tangan mempelai.",
    variants: [{ value: "center", label: "Tengah", hint: "Teks di tengah" }, { value: "split", label: "Terbagi", hint: "Nama besar di kiri" }, { value: "heritage", label: "Warisan", hint: "Emblem budaya dan nama mempelai" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("message", "Pesan penutup", { hint: "Kosongkan untuk memakai pesan penutup dari Data acara." })],
    defaults: { kicker: "Thank you", title: "", message: "" },
  },
  finale: {
    type: "finale", label: "Galeri, RSVP & penutup", icon: "Sparkles", once: true,
    description: "Galeri opsional, RSVP, ucapan, amplop digital, dan salam penutup.",
    variants: [
      { value: "center", label: "Tengah", hint: "Penutup terpusat" },
      { value: "split", label: "Terbagi", hint: "Nama besar dan pesan" },
      { value: "heritage", label: "Warisan", hint: "Emblem budaya" },
    ],
    fields: [
      t("galleryTitle", "Judul galeri", { max: 120 }), t("rsvpTitle", "Judul RSVP", { max: 120 }),
      ta("rsvpDescription", "Keterangan RSVP", { max: 300 }), t("wishesTitle", "Judul ucapan", { max: 120 }),
      ta("wishesDescription", "Keterangan ucapan", { max: 300 }), t("giftTitle", "Judul amplop digital", { max: 120 }),
      ta("giftText", "Pengantar amplop digital", { max: 400 }), t("closingKicker", "Teks kecil penutup", { max: 80 }),
      t("closingTitle", "Judul penutup", { max: 120 }), ta("closingMessage", "Salam penutup", { max: 800 }),
      { key: "galleryVariant", label: "Tata letak galeri", type: "select", options: [{ value: "grid", label: "Kisi" }, { value: "masonry", label: "Mozaik" }, { value: "slider", label: "Geser" }, { value: "editorial", label: "Editorial" }] },
    ],
    defaults: {
      galleryTitle: "Galeri Foto", rsvpTitle: "Konfirmasi Kehadiran", rsvpDescription: "Bantu kami mempersiapkan tempat terbaik untuk Anda.",
      wishesTitle: "Ucapan & Doa", wishesDescription: "Tuliskan doa dan harapan terbaik Anda untuk kami.",
      giftTitle: "Amplop Digital", giftText: "Doa dan kehadiran Anda adalah hadiah terindah.",
      closingKicker: "Thank you", closingTitle: "Terima kasih", closingMessage: "Merupakan kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.", galleryVariant: "grid",
    },
  },
  text: {
    type: "text", label: "Teks bebas", icon: "Type",
    description: "Judul dan paragraf apa saja, dengan tombol opsional.",
    variants: [{ value: "plain", label: "Polos", hint: "Teks saja" }, { value: "image", label: "Dengan foto", hint: "Foto di samping teks" }],
    fields: [t("kicker", "Teks kecil"), t("title", "Judul"), ta("body", "Isi", { max: 2000 }), img("image", "Foto (untuk gaya Dengan foto)"), t("buttonLabel", "Tulisan tombol", { max: 40 }), link("buttonUrl", "Tautan tombol", "https://")],
    defaults: { kicker: "", title: "Judul baru", body: "Tulis sesuatu di sini.", image: null, buttonLabel: "", buttonUrl: "" },
  },
  image: {
    type: "image", label: "Foto besar", icon: "Image",
    description: "Satu foto lebar sebagai pemisah.",
    variants: [{ value: "full", label: "Lebar penuh", hint: "Sampai tepi layar" }, { value: "framed", label: "Berbingkai", hint: "Dengan jarak dan sudut" }],
    fields: [img("image", "Foto"), t("caption", "Keterangan foto")],
    defaults: { image: null, caption: "" },
  },
};

export const SECTION_ORDER: SectionType[] = ["cover", "intro", "greeting", "quote", "couple", "countdown", "event", "location", "story", "gallery", "video", "livestream", "rsvp", "wishes", "gift", "contact", "text", "image", "closing", "finale"];

// Presentations share field definitions and validation with the existing editor.
for (const type of ["cover", "couple", "intro", "event", "story", "gallery"] as const) {
  SECTION_DEFS[type].variants.push(...[
    ["luxe-java", "Royal Javanese Heritage"], ["luxe-floral", "Elegant Floral Romance"],
    ["luxe-minimal", "Modern Minimalist Luxe"], ["luxe-editorial", "Luxury Editorial Cinematic"],
    ["luxe-garden", "Garden Botanical Romance"], ["luxe-islamic", "Islamic Elegant Nusantara"],
  ].map(([value, label]) => ({ value, label, hint: `Komposisi ${label}` })));
}

export const isSectionType = (value: unknown): value is SectionType => typeof value === "string" && value in SECTION_DEFS;

for (const type of ["cover", "intro", "quote", "couple", "countdown", "event", "livestream", "gallery", "gift", "finale"] as const) {
  SECTION_DEFS[type].variants.push({ value: "autoflex", label: "Auto-Flex", hint: "Tata letak mengalir otomatis mengikuti data form" });
}
