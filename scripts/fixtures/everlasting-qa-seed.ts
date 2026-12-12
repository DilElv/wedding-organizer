// Data uji lokal untuk template The Everlasting (bukan data pelanggan). Jalankan: npx tsx scripts/fixtures/everlasting-qa-seed.ts
import { PrismaClient, Prisma } from "@prisma/client";
import { AUTO_FLEX_THEMES } from "../../components/invitation/auto-flex/themes";
import { AR_RUM, autoFlexSections } from "../../components/invitation/auto-flex/engine";

const prisma = new PrismaClient();
const slug = "everlasting-qa-preview";
const media = (name: string) => `/media/everlasting-qa/${name}`;

async function main() {
  const admin = await prisma.user.findFirstOrThrow({ where: { role: "ADMIN" } });
  await prisma.event.deleteMany({ where: { slug } });
  const theme = AUTO_FLEX_THEMES.EVERLASTING_ROYAL_GARDEN;
  const design = { ...theme.design, autoFlex: { version: 1, photoMode: "with", groomNickname: "Arjuna", brideNickname: "Kirana", groomInstagram: "https://instagram.com/example", brideInstagram: "", giftAddress: "Jl. Kenanga Raya No. 12, Kebayoran Baru, Jakarta Selatan 12160" } };
  const event = await prisma.event.create({
    data: {
      slug, title: "QA The Everlasting", groomName: "Arjuna Mahendra Putra, S.T.", brideName: "Kirana Ayu Lestari, S.Psi.",
      groomParents: "Putra kedua dari Bapak Hendra Wijaya & Ibu Ratna Sari", brideParents: "Putri sulung dari Bapak Suryo Atmojo & Ibu Dewi Kartika",
      eventDate: new Date("2027-06-12T02:00:00.000Z"), timezone: "Asia/Jakarta", akadTime: "08.00 – 10.00", receptionTime: "11.00 – 14.00",
      venue: "Grand Ballroom Hotel Dharmawangsa", address: "Jl. Brawijaya Raya No. 26, Pulo, Kebayoran Baru, Jakarta Selatan",
      receptionVenue: "Taman Istana Dharmawangsa", receptionAddress: "Jl. Brawijaya Raya No. 26, Jakarta Selatan",
      mapsUrl: "https://maps.app.goo.gl/example", quote: AR_RUM, quoteSource: "QS. Ar-Rum: 21",
      coverNote: "Dengan penuh rasa syukur, kami mengundang {nama} untuk menjadi bagian dari hari yang telah lama kami nantikan.\n\nSetiap langkah yang membawa kami ke hari ini adalah anugerah, dan kehadiran Anda akan melengkapinya.",
      closingMessage: "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
      template: "EVERLASTING_ROYAL_GARDEN", design: design as unknown as Prisma.InputJsonValue,
      coverImage: media("background_02_01.webp"), groomPhoto: media("background_03_01.webp"), bridePhoto: media("background_01_03.webp"),
      galleryImages: ["background_02_01.webp", "background_03_01.webp", "background_01_03.webp", "background_04_02.webp", "background_01_01.webp", "background_02_03.webp", "garden-fountain.png", "european-palace.png", "background_03_01.webp"].map(media),
      isPublished: true, setupStep: 0, createdById: admin.id, activeUntil: new Date("2027-12-31T00:00:00Z"),
      sections: { create: autoFlexSections().map((s, sortOrder) => ({ type: s.type, variant: s.variant, sortOrder, isVisible: true, content: s.content as Prisma.InputJsonValue, style: s.style as unknown as Prisma.InputJsonValue })) },
      envelopeAccounts: { create: [{ kind: "BANK", provider: "BCA", accountNumber: "1234567890", holder: "Arjuna Mahendra Putra", sortOrder: 0 }, { kind: "EWALLET", provider: "GoPay", accountNumber: "081234567890", holder: "Kirana Ayu Lestari", sortOrder: 1 }] },
      loveStoryItems: { create: [
        { title: "The First Meeting", dateLabel: "2019", description: "Kami bertemu di sebuah perpustakaan kecil, berebut buku yang sama.", sortOrder: 0 },
        { title: "Our Journey", dateLabel: "2021", description: "Jarak dan waktu menguji, namun doa selalu mempertemukan kami kembali.", sortOrder: 1 },
        { title: "The Proposal", dateLabel: "2026", description: "Di bawah lampu taman, sebuah pertanyaan sederhana dijawab dengan air mata bahagia.", sortOrder: 2 },
      ] },
      wishes: { create: [{ name: "Laras", message: "Selamat menempuh hidup baru! Semoga sakinah, mawaddah, warahmah." }, { name: "Bima & Keluarga", message: "Bahagia selalu untuk kalian berdua." }] },
    },
    select: { id: true, slug: true },
  });
  console.log(JSON.stringify(event));
}
main().finally(() => prisma.$disconnect());
