import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Search, Trash2, UploadCloud } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensureJavieraProfile, statsToLines, whatsappLink } from "@/lib/javiera";
import { formatRupiah } from "@/lib/money";
import { entities, profileSections, type EntityKey, type ProfileSectionKey } from "@/lib/cms";
import { ActionForm } from "@/components/action-form";
import { CollectionManager } from "@/components/admin/collection";
import { FieldInputs } from "@/components/admin/fields";
import { RowAction } from "@/components/admin/row-action";
import { deleteLead, setLeadStatus, updateProfileSection, uploadGallery } from "../actions";

export const dynamic = "force-dynamic";

type Block = { type: "profile"; key: ProfileSectionKey } | { type: "entity"; key: EntityKey; intro?: string } | { type: "gallery-upload" } | { type: "leads" };

const pages: Record<string, Block[]> = {
  beranda: [{ type: "profile", key: "beranda" }, { type: "profile", key: "bagian" }],
  tentang: [{ type: "profile", key: "tentang" }, { type: "entity", key: "values", intro: "Tampil di halaman Tentang Kami sebagai nilai kerja Javiera." }, { type: "entity", key: "team", intro: "Foto dan jabatan tim. Tampil di halaman Tentang Kami." }],
  layanan: [{ type: "entity", key: "services", intro: "Tampil di Beranda dan halaman Layanan. Tiap layanan punya halaman detail sendiri (isi lengkap, galeri, harga). Urutan di sini adalah urutan di website." }],
  paket: [{ type: "entity", key: "packages", intro: "Kelompokkan manfaat per kategori, lalu tambahkan bundle opsional berisi harga, diskon, dan detailnya. Paket unggulan tampil menonjol di website." }],
  galeri: [
    { type: "profile", key: "galeri" },
    { type: "entity", key: "albums", intro: "Satu album untuk satu acara. Album tampil sebagai kartu di halaman Galeri dan bisa dibuka berisi semua foto dan videonya." },
    { type: "gallery-upload" },
    { type: "entity", key: "gallery", intro: "Semua foto dan video. Kategori dipakai sebagai tombol filter di halaman Galeri." },
  ],
  testimoni: [{ type: "entity", key: "testimonials", intro: "Hanya masukkan testimoni asli dari klien. Tandai unggulan untuk dijadikan kutipan besar di Beranda." }],
  faq: [{ type: "entity", key: "faqs", intro: "Tampil di halaman Testimoni & FAQ dan Paket & Harga." }],
  kontak: [{ type: "profile", key: "kontak" }, { type: "entity", key: "socials", intro: "Tampil di footer dan halaman Kontak." }],
  pengaturan: [{ type: "entity", key: "menu", intro: "Ubah nama menu, urutan, atau sembunyikan halaman yang belum siap." }, { type: "profile", key: "seo" }],
  "pesan-masuk": [{ type: "leads" }],
};

// Nama halaman asal formulir, sesuai nilai source dari situs publik.
const SOURCE_LABEL: Record<string, string> = { beranda: "Beranda", kontak: "halaman Kontak", paket: "halaman Paket", paket_custom: "Cari paket sesuai budget", layanan: "halaman Layanan", tentang: "halaman Tentang", galeri: "halaman Galeri", testimoni: "halaman Testimoni", portofolio: "halaman Portofolio", beranda_kontak: "Beranda (kontak)" };

export default async function WebsiteSectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { section } = await params;
  const query = await searchParams;
  const blocks = pages[section];
  if (!blocks) notFound();
  const profile = await ensureJavieraProfile();
  // Hanya muat relasi yang dipakai halaman ini; memuat semuanya membuat Paket dan Galeri lambat.
  const used = new Set(blocks.flatMap((block) => block.type === "entity" ? [block.key] : block.type === "gallery-upload" ? ["albums"] : []));
  if (used.has("gallery")) used.add("albums");
  const sorted = (key: string) => used.has(key) ? { orderBy: { sortOrder: "asc" as const } } : false;
  const full = await prisma.companyProfile.findUniqueOrThrow({
    where: { id: profile.id },
    include: {
      values: sorted("values"), services: sorted("services"), packages: sorted("packages"),
      gallery: sorted("gallery"), socials: sorted("socials"), albums: { where: used.has("albums") ? {} : { id: "" }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { items: true } } } },
      testimonials: sorted("testimonials"), faqs: sorted("faqs"), menu: sorted("menu"), team: sorted("team"),
    },
  });
  const lists: Record<EntityKey, Record<string, unknown>[]> = {
    values: full.values ?? [], services: full.services ?? [], packages: (full.packages ?? []).map((p) => ({
      ...p, benefits: Array.isArray(p.benefits) ? p.benefits : [],
      _meta: [p.category, p.priceAmount ? formatRupiah(p.priceAmount) : null, p.discountPercent ? `diskon ${p.discountPercent}%` : null].filter(Boolean).join(" · "),
    })),
    // _title dan _meta hanya untuk baris daftar; tidak ikut ke form karena bukan field.
    albums: (full.albums ?? []).map(({ _count, ...album }) => ({ ...album, _meta: [album.category, `${_count.items} foto/video`].filter(Boolean).join(" · ") })),
    gallery: (full.gallery ?? []).map((item) => ({ ...item, _title: item.caption || (item.kind === "VIDEO" ? "Video tanpa keterangan" : "Foto tanpa keterangan"), _meta: [item.kind === "VIDEO" ? "Video" : "Foto", (full.albums ?? []).find((a) => a.id === item.albumId)?.title, item.category].filter(Boolean).join(" · ") })),
    testimonials: full.testimonials ?? [], faqs: full.faqs ?? [], socials: full.socials ?? [], menu: full.menu ?? [], team: full.team ?? [],
  };
  const profileValues: Record<string, unknown> = { ...full, stats: statsToLines(full.stats) };

  return (
    <>
      {blocks.map((block) => {
        if (block.type === "profile") {
          const config = profileSections[block.key];
          return (
            <section key={block.key} className="card p-4 sm:p-6">
              <h3 className="text-lg font-bold">{config.label}</h3>
              <p className="mb-6 mt-1 max-w-2xl text-sm text-slate-500">{config.description}</p>
              <ActionForm action={updateProfileSection} submitLabel="Simpan perubahan" successMessage="Website diperbarui." className="grid gap-6">
                <input type="hidden" name="section" value={block.key} />
                <FieldInputs fields={config.fields} values={profileValues} />
              </ActionForm>
            </section>
          );
        }
        if (block.type === "entity") {
          return <CollectionManager key={block.key} entity={block.key} items={lists[block.key] as (Record<string, unknown> & { id: string })[]} intro={block.intro} />;
        }
        if (block.type === "gallery-upload") {
          return (
            <section key="upload" className="card p-4 sm:p-6">
              <h3 className="flex items-center gap-2 text-lg font-bold"><UploadCloud size={20} className="text-gold-deep" /> Unggah foto & video</h3>
              <p className="mb-5 mt-1 text-sm text-slate-500">Pilih banyak file sekaligus. Foto dikecilkan otomatis. Video dikompres (720p) lalu disimpan di Cloudinary, jadi proses unggah video butuh waktu beberapa saat.</p>
              <ActionForm action={uploadGallery} submitLabel="Unggah" pendingLabel="Mengunggah dan mengompres..." resetOnSuccess successMessage="Media berhasil diunggah." className="grid gap-4">
                <input type="file" name="files" accept="image/*,video/mp4,video/quicktime,video/webm" multiple required className="block w-full rounded-xl border border-dashed bg-slate-50 p-5 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium">Masukkan ke album
                    <select name="albumId" defaultValue="" className="field mt-1.5">
                      <option value="">Tanpa album</option>
                      {full.albums.map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}
                    </select>
                    <span className="mt-1 block text-xs font-normal text-slate-500">Buat album dulu di kotak Album galeri di atas.</span>
                  </label>
                  <label className="block text-sm font-medium">Kategori untuk semua file ini (opsional)
                    <input name="category" maxLength={60} placeholder="Dekorasi, Akad, Resepsi" className="field mt-1.5" />
                  </label>
                </div>
              </ActionForm>
            </section>
          );
        }
        return <Leads key="leads" profileId={profile.id} whatsappPrefix={full.brandName} q={query.q ?? ""} status={query.status ?? ""} page={Number(query.page) || 1} />;
      })}
    </>
  );
}

const statusLabel = { NEW: "Baru", CONTACTED: "Sudah dihubungi", CLOSED: "Selesai" } as const;
const statusTone = { NEW: "bg-gold/20 text-gold-deep", CONTACTED: "bg-sky-100 text-sky-800", CLOSED: "bg-emerald-100 text-emerald-800" } as const;

const LEADS_PER_PAGE = 30;

async function Leads({ profileId, whatsappPrefix, q, status, page }: { profileId: string; whatsappPrefix: string; q: string; status: string; page: number }) {
  const term = q.trim().slice(0, 100);
  const statusFilter = (["NEW", "CONTACTED", "CLOSED"] as const).find((s) => s === status);
  const where = {
    profileId,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(term ? { OR: ["name", "phone", "email", "message", "packageInterest", "budget", "eventDate"].map((key) => ({ [key]: { contains: term, mode: "insensitive" as const } })) } : {}),
  };
  const [leads, total, counts] = await Promise.all([
    prisma.leadInquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: LEADS_PER_PAGE, skip: (Math.max(1, page) - 1) * LEADS_PER_PAGE }),
    prisma.leadInquiry.count({ where }),
    prisma.leadInquiry.groupBy({ by: ["status"], where: { profileId }, _count: true }),
  ]);
  const countOf = (s?: string) => counts.filter((c) => !s || c.status === s).reduce((sum, c) => sum + c._count, 0);
  const pages = Math.max(1, Math.ceil(total / LEADS_PER_PAGE));
  const href = (next: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { q: term, status: statusFilter, page: undefined, ...next };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, String(v));
    const qs = params.toString();
    return `/website/pesan-masuk${qs ? `?${qs}` : ""}`;
  };
  return (
    <section className="card overflow-hidden">
      <div className="border-b bg-slate-50/70 px-4 py-4 sm:px-6">
        <h3 className="text-lg font-bold">Pesan masuk dari website</h3>
        <p className="mt-1 text-sm text-slate-500">Calon klien yang mengisi formulir konsultasi. Hubungi secepatnya, peluang terbaik ada di jam pertama.</p>
        <form action="/website/pesan-masuk" className="mt-4 flex flex-col gap-2 sm:flex-row">
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          <label className="relative flex-1">
            <span className="sr-only">Cari pesan</span>
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
            <input type="search" name="q" defaultValue={term} placeholder="Cari nama, nomor, email, paket, atau isi pesan" className="field !pl-10" />
          </label>
          <button className="btn-primary">Cari</button>
        </form>
        <nav aria-label="Filter status" className="mt-3 flex flex-wrap gap-2">
          {([[undefined, "Semua"], ["NEW", "Baru"], ["CONTACTED", "Sudah dihubungi"], ["CLOSED", "Selesai"]] as const).map(([value, label]) => {
            const active = statusFilter === value;
            return (
              <Link key={label} href={href({ status: value })} aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium ${active ? "border-ink bg-ink text-white" : "bg-white text-slate-700 hover:bg-slate-50"}`}>
                {label} <span className={`tabular-nums ${active ? "text-white/70" : "text-slate-400"}`}>{countOf(value)}</span>
              </Link>
            );
          })}
        </nav>
        {term && <p className="mt-3 text-sm text-slate-600">{total} hasil untuk “{term}”. <Link href={href({ q: undefined })} className="font-semibold text-gold-deep hover:underline">Hapus pencarian</Link></p>}
      </div>
      {leads.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-slate-500">{term || statusFilter ? "Tidak ada pesan yang cocok. Coba kata kunci lain." : "Belum ada pesan. Formulir ada di halaman Kontak dan di bagian bawah banyak halaman."}</p>
      ) : (
        <ul className="divide-y">
          {leads.map((lead) => {
            const link = whatsappLink(lead.phone, `Halo ${lead.name}, terima kasih telah menghubungi ${whatsappPrefix}.`);
            return (
              <li key={lead.id} className="grid gap-3 p-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{lead.name}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone[lead.status]}`}>{statusLabel[lead.status]}</span>
                    <span className="text-xs text-slate-400">{lead.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{[lead.phone, lead.email, lead.eventDate && `Acara ${lead.eventDate}`, lead.packageInterest && `Paket ${lead.packageInterest}`, lead.budget].filter(Boolean).join(" · ")}</p>
                  {(lead.guestCount || lead.needs.length > 0 || lead.suggested || lead.source) && (
                    <dl className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      {lead.source && <div className="rounded-full bg-slate-100 px-2.5 py-1"><dt className="sr-only">Sumber</dt><dd>Dari {SOURCE_LABEL[lead.source] ?? lead.source}</dd></div>}
                      {lead.guestCount && <div className="rounded-full bg-slate-100 px-2.5 py-1"><dt className="sr-only">Tamu</dt><dd>{lead.guestCount.toLocaleString("id-ID")} tamu</dd></div>}
                      {lead.needs.length > 0 && <div className="rounded-full bg-slate-100 px-2.5 py-1"><dt className="sr-only">Kebutuhan</dt><dd>{lead.needs.join(", ")}</dd></div>}
                      {lead.suggested && <div className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-900"><dt className="inline">Saran paket: </dt><dd className="inline font-semibold">{lead.suggested}</dd></div>}
                    </dl>
                  )}
                  {lead.message && <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{lead.message}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {link && <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary !bg-emerald-600 !px-3 !py-2 text-sm"><MessageCircle size={16} /> Hubungi</a>}
                  {(["NEW", "CONTACTED", "CLOSED"] as const).filter((s) => s !== lead.status).map((s) => (
                    <RowAction key={s} action={setLeadStatus} fields={{ id: lead.id, status: s }} label={`Tandai ${statusLabel[s]}`} className="!w-auto border px-3 text-xs font-semibold">{statusLabel[s]}</RowAction>
                  ))}
                  <RowAction action={deleteLead} fields={{ id: lead.id }} label="Hapus pesan" confirm="Hapus pesan ini?" tone="danger"><Trash2 size={16} /></RowAction>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Halaman" className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm sm:px-6">
          {page > 1 ? <Link href={href({ page: page - 1 })} className="btn-secondary">Sebelumnya</Link> : <span />}
          <span className="text-slate-500">Halaman {page} dari {pages}</span>
          {page < pages ? <Link href={href({ page: page + 1 })} className="btn-secondary">Berikutnya</Link> : <span />}
        </nav>
      )}
    </section>
  );
}
