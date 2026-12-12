// Definisi field CMS company profile. Dipakai oleh form admin dan server action generik,
// jadi menambah entitas baru cukup menambah satu konfigurasi di sini.

export type FieldType = "text" | "textarea" | "url" | "image" | "images" | "bool" | "number" | "select" | "lines" | "rupiah" | "percent" | "benefitGroups" | "bundles";

export type Field = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  hint?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  wide?: boolean;
};

export type EntityKey = "values" | "services" | "packages" | "albums" | "gallery" | "testimonials" | "faqs" | "socials" | "menu" | "team";

export type EntityConfig = {
  key: EntityKey;
  model: "companyValue" | "companyService" | "companyPackage" | "galleryAlbum" | "companyGalleryImage" | "testimonial" | "faqItem" | "companySocial" | "siteMenuItem" | "teamMember";
  label: string;
  singular: string;
  titleKey: string;
  subtitleKey?: string;
  imageKey?: string;
  fields: Field[];
  slug?: boolean;
  published?: string;
  featured?: string;
  noCreate?: boolean;
  noDelete?: boolean;
  empty: string;
};

const SOCIAL_PLATFORMS = ["Instagram", "TikTok", "Facebook", "YouTube", "Pinterest", "WhatsApp Channel", "LinkedIn", "X"].map((value) => ({ value, label: value }));

export const entities: Record<EntityKey, EntityConfig> = {
  values: {
    key: "values", model: "companyValue", label: "Nilai & keunggulan", singular: "nilai", titleKey: "title", published: "isPublished",
    empty: "Belum ada nilai. Tambahkan 3 sampai 4 keunggulan yang membedakan Javiera.",
    fields: [
      { key: "title", label: "Judul", type: "text", required: true, max: 100 },
      { key: "description", label: "Deskripsi", type: "textarea", required: true, max: 400, wide: true },
    ],
  },
  services: {
    key: "services", model: "companyService", label: "Layanan", singular: "layanan", titleKey: "title", subtitleKey: "priceLabel", imageKey: "imageUrl", published: "isPublished", slug: true,
    empty: "Belum ada layanan. Mulai dari layanan utama, misalnya wedding planner, dekorasi, atau dokumentasi.",
    fields: [
      { key: "title", label: "Nama layanan", type: "text", required: true, max: 100 },
      { key: "priceAmount", label: "Harga mulai dari", type: "rupiah", placeholder: "Rp 15.000.000", hint: "Ketik angka saja, otomatis jadi format Rupiah. Kosongkan bila harga sesuai konsultasi." },
      { key: "priceLabel", label: "Keterangan harga", type: "text", max: 80, placeholder: "mulai dari" },
      { key: "description", label: "Ringkasan singkat", type: "textarea", required: true, max: 700, hint: "Tampil di kartu layanan di Beranda dan daftar Layanan.", wide: true },
      { key: "body", label: "Isi halaman lengkap", type: "textarea", max: 8000, hint: "Tampil di halaman detail layanan. Pisahkan paragraf dengan baris kosong. Baris diawali ## menjadi subjudul.", wide: true },
      { key: "features", label: "Poin layanan", type: "lines", max: 1500, hint: "Satu poin per baris. Tampil sebagai daftar yang termasuk.", wide: true },
      { key: "imageUrl", label: "Foto sampul", type: "image", wide: true },
      { key: "images", label: "Galeri foto layanan", type: "images", wide: true, hint: "Bisa pilih banyak foto sekaligus. Tampil di halaman detail." },
      { key: "ctaLabel", label: "Teks tombol", type: "text", max: 80, placeholder: "Konsultasikan layanan" },
      { key: "whatsappMessage", label: "Pesan WhatsApp otomatis", type: "textarea", max: 700, wide: true },
      { key: "seoTitle", label: "Judul SEO (opsional)", type: "text", max: 160, wide: true },
      { key: "seoDescription", label: "Deskripsi SEO (opsional)", type: "textarea", max: 300, wide: true },
    ],
  },
  packages: {
    key: "packages", model: "companyPackage", label: "Paket & harga", singular: "paket", titleKey: "title", subtitleKey: "_meta", imageKey: "coverImage",
    published: "isPublished", featured: "isHighlighted", slug: true,
    empty: "Belum ada paket. Tambahkan paket beserta harga dan manfaatnya.",
    fields: [
      { key: "title", label: "Nama paket", type: "text", required: true, max: 100 },
      { key: "category", label: "Kelompok paket", type: "text", max: 60, placeholder: "Akad & Tasyakuran", hint: "Paket dengan nama kelompok yang sama tampil berdampingan di halaman Paket dan dibandingkan bersama. Tulis sama persis untuk paket sekelompok." },
      { key: "badge", label: "Lencana", type: "text", max: 60, placeholder: "Paling dipilih" },
      { key: "priceAmount", label: "Harga normal", type: "rupiah", placeholder: "Rp 35.000.000", hint: "Ketik angka saja, otomatis jadi format Rupiah. Kosongkan bila harga sesuai kebutuhan." },
      { key: "discountPercent", label: "Diskon (%)", type: "percent", placeholder: "10", hint: "Isi 0 sampai 100. Harga normal tampil dicoret dan harga setelah diskon tampil besar." },
      { key: "priceLabel", label: "Keterangan harga", type: "text", max: 80, placeholder: "mulai dari" },
      { key: "capacity", label: "Kapasitas tamu maksimal", type: "number", placeholder: "500", hint: "Paket tidak disarankan bila tamu pengunjung melebihi angka ini. Kosongkan bila tidak dibatasi." },
      { key: "description", label: "Deskripsi singkat", type: "textarea", max: 700, wide: true },
      { key: "benefits", label: "Manfaat paket", type: "benefitGroups", hint: "Kelompokkan isi paket berdasarkan kategori, misalnya Dekorasi, Konsumsi, atau Dokumentasi.", wide: true },
      { key: "bundles", label: "Bundle tambahan", type: "bundles", hint: "Tambahkan pilihan bundle dengan harga, diskon, dan isi masing-masing.", wide: true },
      { key: "coverImage", label: "Foto paket", type: "image", wide: true },
      { key: "whatsappMessage", label: "Pesan WhatsApp otomatis", type: "textarea", max: 700, wide: true },
    ],
  },
  albums: {
    key: "albums", model: "galleryAlbum", label: "Album galeri", singular: "album", titleKey: "title", subtitleKey: "_meta", imageKey: "coverUrl", published: "isPublished", slug: true,
    empty: "Belum ada album. Buat album, lalu unggah banyak foto dan video ke dalamnya.",
    fields: [
      { key: "title", label: "Judul album", type: "text", required: true, max: 120, placeholder: "Anisa & Rizky, Padang 2026" },
      { key: "category", label: "Kategori", type: "text", max: 60, placeholder: "Resepsi", hint: "Tulis sama persis dengan salah satu nama di Kategori galeri." },
      { key: "description", label: "Cerita singkat", type: "textarea", max: 1500, wide: true },
      { key: "coverUrl", label: "Foto sampul", type: "image", hint: "Kosongkan untuk memakai foto pertama di album.", wide: true },
    ],
  },
  gallery: {
    key: "gallery", model: "companyGalleryImage", label: "Foto & video", singular: "media", titleKey: "_title", subtitleKey: "_meta", imageKey: "imageUrl", published: "isPublished",
    empty: "Galeri masih kosong. Unggah beberapa foto atau video sekaligus dari kotak di atas.", noCreate: true,
    fields: [
      { key: "caption", label: "Keterangan", type: "text", max: 200 },
      { key: "category", label: "Kategori", type: "text", max: 60, placeholder: "Dekorasi", hint: "Tulis sama persis dengan salah satu nama di Kategori galeri." },
      { key: "altText", label: "Teks alternatif (SEO)", type: "text", max: 200, wide: true },
    ],
  },
  testimonials: {
    key: "testimonials", model: "testimonial", label: "Testimoni", singular: "testimoni", titleKey: "name", subtitleKey: "role", imageKey: "photoUrl",
    published: "isPublished", featured: "isFeatured",
    empty: "Belum ada testimoni. Hanya masukkan testimoni asli dari klien.",
    fields: [
      { key: "name", label: "Nama klien", type: "text", required: true, max: 100 },
      { key: "role", label: "Keterangan", type: "text", max: 120, placeholder: "Pengantin, Jakarta 2026" },
      { key: "quote", label: "Testimoni", type: "textarea", required: true, max: 900, wide: true },
      { key: "photoUrl", label: "Foto klien (opsional)", type: "image", wide: true },
      { key: "images", label: "Foto momen acara (opsional)", type: "images", wide: true, hint: "Bisa pilih banyak foto sekaligus. Tampil di bawah testimoni." },
    ],
  },
  team: {
    key: "team", model: "teamMember", label: "Tim kami", singular: "anggota tim", titleKey: "name", subtitleKey: "role", imageKey: "photoUrl", published: "isPublished",
    empty: "Belum ada anggota tim. Tambahkan foto dan jabatan tim Javiera.",
    fields: [
      { key: "name", label: "Nama", type: "text", required: true, max: 100 },
      { key: "role", label: "Jabatan", type: "text", max: 100, placeholder: "Wedding Planner" },
      { key: "bio", label: "Bio singkat (opsional)", type: "textarea", max: 300, wide: true },
      { key: "photoUrl", label: "Foto", type: "image", wide: true, hint: "Foto portrait 4:5 terlihat paling rapi." },
    ],
  },
  faqs: {
    key: "faqs", model: "faqItem", label: "FAQ", singular: "pertanyaan", titleKey: "question", published: "isPublished",
    empty: "Belum ada FAQ. Tulis pertanyaan yang paling sering ditanyakan calon klien.",
    fields: [
      { key: "question", label: "Pertanyaan", type: "text", required: true, max: 240, wide: true },
      { key: "answer", label: "Jawaban", type: "textarea", required: true, max: 1500, wide: true },
    ],
  },
  socials: {
    key: "socials", model: "companySocial", label: "Media sosial", singular: "akun", titleKey: "platform", subtitleKey: "url", published: "isPublished",
    empty: "Belum ada akun media sosial.",
    fields: [
      { key: "platform", label: "Platform", type: "select", required: true, options: SOCIAL_PLATFORMS },
      { key: "url", label: "Tautan profil", type: "url", required: true, max: 2000, placeholder: "https://instagram.com/javiera.wedding", wide: true },
    ],
  },
  menu: {
    key: "menu", model: "siteMenuItem", label: "Menu navigasi", singular: "menu", titleKey: "label", subtitleKey: "path", published: "isVisible", noCreate: true, noDelete: true,
    empty: "Menu akan dibuat otomatis.",
    fields: [{ key: "label", label: "Nama menu", type: "text", required: true, max: 40 }],
  },
};

export type ProfileSectionKey = "beranda" | "bagian" | "galeri" | "tentang" | "kontak" | "seo";

export const profileSections: Record<ProfileSectionKey, { label: string; description: string; fields: Field[] }> = {
  beranda: {
    label: "Beranda & tombol utama",
    description: "Bagian pertama yang dilihat calon klien. Judul singkat dan satu tindakan jelas mengubah pengunjung menjadi percakapan WhatsApp.",
    fields: [
      { key: "brandName", label: "Nama brand", type: "text", required: true, max: 100 },
      { key: "logoUrl", label: "Logo", type: "image", hint: "Kosongkan untuk memakai logo emas Javiera bawaan.", wide: true },
      { key: "tagline", label: "Tagline singkat", type: "textarea", max: 300, hint: "Tampil di footer dan di bawah judul halaman Tentang Kami.", wide: true },
      { key: "heroTitle", label: "Judul utama", type: "textarea", max: 220, hint: "Maksimal 7 kata terbaca paling kuat.", wide: true },
      { key: "heroSubtitle", label: "Kalimat pendukung", type: "textarea", max: 600, wide: true },
      { key: "heroCtaLabel", label: "Teks tombol utama", type: "text", max: 60 },
      { key: "heroSecondaryLabel", label: "Teks tombol kedua", type: "text", max: 60 },
      { key: "heroImage", label: "Foto utama (desktop)", type: "image", hint: "Foto lebar (landscape 16:9 atau 3:2), tampil penuh selebar layar. Otomatis dikompres.", wide: true },
      { key: "heroMobileImage", label: "Foto utama (HP, opsional)", type: "image", hint: "Foto portrait 4:5 untuk layar HP. Kosongkan untuk memakai foto desktop.", wide: true },
      { key: "ctaTitle", label: "Judul ajakan di bagian bawah", type: "text", max: 160, wide: true },
      { key: "ctaSubtitle", label: "Kalimat ajakan", type: "textarea", max: 400, wide: true },
      { key: "isPublished", label: "Tayangkan website ke publik", type: "bool", wide: true },
    ],
  },
  bagian: {
    label: "Bagian di Beranda",
    description: "Judul, kalimat pengantar, dan tampil/sembunyi tiap bagian di Beranda. Kosongkan judul untuk memakai teks bawaan.",
    fields: [
      { key: "servicesTitle", label: "Judul bagian Layanan", type: "text", max: 160, placeholder: "Satu tim untuk seluruh persiapan", wide: true },
      { key: "servicesIntro", label: "Pengantar bagian Layanan", type: "textarea", max: 400, wide: true },
      { key: "packagesTitle", label: "Judul bagian Paket", type: "text", max: 160, placeholder: "Paket dengan harga terbuka", wide: true },
      { key: "packagesIntro", label: "Pengantar bagian Paket", type: "textarea", max: 400, wide: true },
      { key: "processTitle", label: "Judul bagian Alur kerja", type: "text", max: 160, placeholder: "Dari obrolan pertama sampai hari-H", wide: true },
      { key: "processIntro", label: "Pengantar bagian Alur kerja", type: "textarea", max: 400, wide: true },
      { key: "processSteps", label: "Langkah alur kerja", type: "lines", max: 2000, hint: "Satu langkah per baris. Format: Judul | Penjelasan. Kosongkan untuk memakai 4 langkah bawaan.", wide: true },
      { key: "galleryTitle", label: "Judul bagian Galeri", type: "text", max: 160, placeholder: "Momen yang kami abadikan", wide: true },
      { key: "galleryIntro", label: "Pengantar bagian Galeri", type: "textarea", max: 400, wide: true },
      { key: "faqTitle", label: "Judul bagian FAQ", type: "text", max: 160, placeholder: "Pertanyaan yang sering diajukan", wide: true },
      { key: "contactTitle", label: "Judul bagian Kontak & lokasi", type: "text", max: 160, placeholder: "Mampir ke studio kami", wide: true },
      { key: "homeShowServices", label: "Tampilkan bagian Layanan", type: "bool" },
      { key: "homeShowGallery", label: "Tampilkan bagian Galeri", type: "bool" },
      { key: "homeShowPackages", label: "Tampilkan bagian Paket", type: "bool" },
      { key: "homeShowProcess", label: "Tampilkan bagian Alur kerja", type: "bool" },
      { key: "homeShowTestimonials", label: "Tampilkan bagian Testimoni", type: "bool" },
      { key: "homeShowFaq", label: "Tampilkan bagian FAQ", type: "bool" },
      { key: "homeShowContact", label: "Tampilkan bagian Kontak & peta", type: "bool" },
    ],
  },
  galeri: {
    label: "Kategori galeri",
    description: "Kategori tampil sebagai menu filter di halaman Galeri, sesuai urutan di sini. Kategori tanpa foto tidak ditampilkan.",
    fields: [
      { key: "galleryCategories", label: "Daftar kategori", type: "lines", max: 1000, placeholder: "Dekorasi\nAkad\nResepsi", hint: "Satu kategori per baris. Lalu isi kolom Kategori pada tiap foto dengan nama yang sama persis.", wide: true },
    ],
  },
  tentang: {
    label: "Tentang kami",
    description: "Cerita Javiera, siapa tim di baliknya, dan angka pencapaian yang benar-benar nyata.",
    fields: [
      { key: "aboutTitle", label: "Judul", type: "text", max: 160, wide: true },
      { key: "aboutDescription", label: "Pengantar singkat", type: "textarea", max: 2000, wide: true },
      { key: "aboutStory", label: "Cerita lengkap", type: "textarea", max: 5000, hint: "Pisahkan paragraf dengan baris kosong.", wide: true },
      { key: "aboutImage", label: "Foto tim atau studio", type: "image", wide: true },
      { key: "stats", label: "Angka pencapaian", type: "lines", max: 400, hint: "Format: 120 | Pernikahan terselenggara. Isi hanya angka yang nyata; kosongkan bila belum ada.", wide: true },
    ],
  },
  kontak: {
    label: "Kontak & lokasi",
    description: "Nomor WhatsApp dipakai di semua tombol konsultasi. Isi dengan nomor yang aktif dibalas.",
    fields: [
      { key: "whatsappNumber", label: "Nomor WhatsApp", type: "text", max: 30, placeholder: "628123456789" },
      { key: "whatsappMessage", label: "Pesan WhatsApp otomatis", type: "textarea", max: 700, wide: true },
      { key: "email", label: "Email", type: "text", max: 254 },
      { key: "officeName", label: "Nama kantor atau studio", type: "text", max: 160 },
      { key: "officeHours", label: "Jam operasional", type: "text", max: 400 },
      { key: "officeAddress", label: "Alamat", type: "textarea", max: 800, wide: true },
      { key: "contactIntro", label: "Kalimat pengantar halaman Kontak", type: "textarea", max: 400, wide: true },
      { key: "mapsUrl", label: "Tautan Google Maps", type: "url", max: 2000, hint: "Dipakai tombol Buka di Google Maps. Tempel tautan dari tombol Bagikan di Google Maps.", wide: true },
      { key: "mapsEmbedUrl", label: "Tautan embed peta", type: "url", max: 2000, hint: "Opsional. Google Maps, Bagikan, Sematkan peta, salin nilai src (atau tempel kode iframe utuh). Kosongkan: peta dibuat otomatis dari alamat.", wide: true },
    ],
  },
  seo: {
    label: "SEO & pratinjau tautan",
    description: "Judul dan deskripsi yang muncul di Google dan saat tautan dibagikan.",
    fields: [
      { key: "seoTitle", label: "Judul SEO", type: "text", max: 160, wide: true },
      { key: "seoDescription", label: "Deskripsi SEO", type: "textarea", max: 300, wide: true },
      { key: "ogImage", label: "Gambar pratinjau tautan", type: "image", wide: true },
    ],
  },
};

export const DEFAULT_MENU = [
  { key: "beranda", label: "Beranda", path: "/" },
  { key: "tentang", label: "Tentang Kami", path: "/tentang" },
  { key: "layanan", label: "Layanan", path: "/layanan" },
  { key: "galeri", label: "Galeri", path: "/galeri" },
  { key: "paket", label: "Paket & Harga", path: "/paket" },
  { key: "testimoni", label: "Testimoni & FAQ", path: "/testimoni" },
  { key: "kontak", label: "Kontak", path: "/kontak" },
];

export const URL_PATTERN = /^(https?:\/\/|\/uploads\/|\/media\/)/;
