import { PRESETS } from "../../components/invitation/presets";
import type { InvitationEvent } from "../../components/invitation/types";
import type { TemplateKey } from "../../components/invitation/design";

/** Synthetic data only. Never uses a production account, database, or upload. */
export function auditEvent(template: TemplateKey = "BOTANICAL", stress = false): InvitationEvent {
  return {
    slug: "layout-audit-only", title: "Audit undangan", template,
    groomName: stress ? "Muhammad Daffa Abdurrahman Pratama Kusumawardhana" : "Muhammad Daffa",
    brideName: stress ? "Luffia Annisa Putri Maharani Kusumawardhani" : "Luffia Annisa",
    groomParents: "Putra Kedua dari Bapak Nafi’ar & Ibu Sriyam Supartrini Tirto Atmojo",
    brideParents: "Putri Kedua dari Bapak Arfan Arifin & Ibu Idariani",
    eventDate: "2026-11-08T01:00:00.000Z", timezone: "Asia/Jakarta", akadTime: "08.00 - 10.00 WIB", receptionTime: "11.00 – 14.00",
    venue: stress ? "Gedung Serbaguna Cendana Alami Niaga dan Pusat Pertemuan Keluarga Besar" : "Masjid Jami An Noor Ciputat",
    address: stress ? "Jalan Pahlawan Nasional Nomor 123, Kelurahan Pondok Ranji, Kecamatan Ciputat Timur, Kota Tangerang Selatan, Provinsi Banten, Indonesia. Pintu masuk melalui gerbang utama sebelah timur." : "Jalan Cendana No. 8, Ciputat, Tangerang Selatan, Banten",
    akadVenue: null, akadAddress: null, receptionVenue: null, receptionAddress: null,
    coverNote: "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dan memberikan doa restu.", closingMessage: "Terima kasih atas doa dan kehadiran Anda.", quote: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup.", quoteSource: "QS. Ar-Rum: 21",
    design: PRESETS[template].design, sections: PRESETS[template].sections.map((section, i) => ({ ...section, id: `audit-${i}` })),
    coverImage: "/studio/scenes/pasangan-taman.webp", groomPhoto: "/studio/scenes/pasangan-modern.webp", bridePhoto: "/studio/scenes/pasangan-taman.webp", coverFocus: null,
    galleryImages: ["/studio/scenes/pasangan-taman.webp", "/studio/scenes/pasangan-modern.webp", "/studio/scenes/dekorasi.webp", "/studio/scenes/bunga.webp"],
    mapsUrl: null, musicUrl: null, musicTitle: null, videoUrl: null, liveStreamUrl: null, instagramUrl: null,
    loveStory: null, loveStoryItems: [{ id: "story", title: "Awal pertemuan", dateLabel: "2024", description: "Sebuah pertemuan sederhana menjadi awal perjalanan kami." }],
    envelopeAccounts: [{ id: "bank", kind: "BANK", provider: "Bank Contoh", accountNumber: "0000000000", holder: "Nama Contoh" }],
    wishes: [{ id: "wish", name: "Keluarga Besar", message: "Semoga berbahagia dan selalu dilimpahi keberkahan.", createdAt: "2026-11-01T00:00:00Z" }], isPublished: false, activeUntil: null,
  };
}
