// Pesan undangan WhatsApp: normalisasi nomor, template dengan variabel, dan tautan wa.me.

// 0812-3456-7890, +62 812 3456 7890, 812 3456 7890, dan 6281234567890 semuanya menjadi 6281234567890.
export function normalizePhone(input: string | null | undefined): string | null {
  let digits = String(input ?? "").replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  return digits.length >= 9 && digits.length <= 15 ? digits : null;
}

export const WA_VARIABLES: { key: string; label: string; sample: string }[] = [
  { key: "nama", label: "Nama tamu", sample: "Bapak Budi Santoso" },
  { key: "link", label: "Link undangan", sample: "https://wedding.bikinsaas.com/invite/anisa-rizky/guest/abc123" },
  { key: "pasangan", label: "Nama mempelai", sample: "Anisa & Rizky" },
  { key: "tanggal", label: "Tanggal acara", sample: "Senin, 9 November 2026" },
  { key: "jam", label: "Jam acara", sample: "08.00 - 10.00" },
  { key: "lokasi", label: "Nama tempat", sample: "Gedung Serbaguna" },
  { key: "alamat", label: "Alamat", sample: "Jl. Contoh No. 1, Padang" },
];

export const WA_PRESETS: { label: string; text: string }[] = [
  {
    label: "Formal",
    text: "Kepada Yth.\n{nama}\n\nDengan penuh hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan kami, {pasangan}.\n\nHari/tanggal: {tanggal}\nTempat: {lokasi}\n\nUndangan digital dapat dibuka di sini:\n{link}\n\nMerupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Terima kasih.",
  },
  {
    label: "Islami",
    text: "Assalamu'alaikum Wr. Wb.\n\nKepada Yth.\n{nama}\n\nDengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan kami, {pasangan}.\n\nHari/tanggal: {tanggal}\nTempat: {lokasi}\n\nBuka undangan digital kami di sini:\n{link}\n\nAtas kehadiran dan doa restunya, kami ucapkan terima kasih. Wassalamu'alaikum Wr. Wb.",
  },
  {
    label: "Santai",
    text: "Halo {nama}!\n\nKami ({pasangan}) akan menikah dan ingin sekali kamu hadir.\n\n{tanggal}, di {lokasi}.\n\nLihat undangannya di sini ya:\n{link}\n\nDitunggu kehadirannya!",
  },
  { label: "Singkat", text: "Halo {nama}, kami mengundang Anda ke pernikahan {pasangan} pada {tanggal} di {lokasi}. Undangan lengkap: {link}" },
];

export const DEFAULT_WA_TEMPLATE = WA_PRESETS[1].text;

export function renderWa(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => vars[key] ?? match);
}

export function waUrl(phone: string | null | undefined, text: string) {
  const number = normalizePhone(phone);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null;
}

export type WaEventVars = { pasangan: string; tanggal: string; jam: string; lokasi: string; alamat: string; origin: string; slug: string };

export function guestVars(event: WaEventVars, guest: { name: string; token: string }): Record<string, string> {
  return { nama: guest.name, link: `${event.origin}/invite/${event.slug}/guest/${guest.token}`, pasangan: event.pasangan, tanggal: event.tanggal, jam: event.jam, lokasi: event.lokasi, alamat: event.alamat };
}
