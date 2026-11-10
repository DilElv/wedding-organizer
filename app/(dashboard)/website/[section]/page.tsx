import { notFound } from "next/navigation";
import { MessageCircle, Trash2, UploadCloud } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensureJavieraProfile, statsToLines, whatsappLink } from "@/lib/javiera";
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
  tentang: [{ type: "profile", key: "tentang" }, { type: "entity", key: "values", intro: "Tampil di halaman Tentang Kami sebagai nilai kerja Javiera." }],
  layanan: [{ type: "entity", key: "services", intro: "Tampil di Beranda dan halaman Layanan. Urutan di sini adalah urutan di website." }],
  paket: [{ type: "entity", key: "packages", intro: "Paket yang ditandai unggulan tampil menonjol. Daftar manfaat otomatis menjadi tabel perbandingan." }],
  portofolio: [{ type: "entity", key: "portfolio", intro: "Tandai unggulan untuk menampilkan proyek di Beranda. Tiap proyek punya halaman cerita sendiri." }],
  galeri: [{ type: "profile", key: "galeri" }, { type: "gallery-upload" }, { type: "entity", key: "gallery", intro: "Kategori dipakai sebagai tombol filter di halaman Galeri." }],
  testimoni: [{ type: "entity", key: "testimonials", intro: "Hanya masukkan testimoni asli dari klien. Tandai unggulan untuk dijadikan kutipan besar di Beranda." }],
  faq: [{ type: "entity", key: "faqs", intro: "Tampil di halaman Testimoni & FAQ dan Paket & Harga." }],
  kontak: [{ type: "profile", key: "kontak" }, { type: "entity", key: "socials", intro: "Tampil di footer dan halaman Kontak." }],
  pengaturan: [{ type: "entity", key: "menu", intro: "Ubah nama menu, urutan, atau sembunyikan halaman yang belum siap." }, { type: "profile", key: "seo" }],
  "pesan-masuk": [{ type: "leads" }],
};

// Nama halaman asal formulir, sesuai nilai source dari situs publik.
const SOURCE_LABEL: Record<string, string> = { beranda: "Beranda", kontak: "halaman Kontak", paket: "halaman Paket", paket_custom: "Cari paket sesuai budget", layanan: "halaman Layanan", tentang: "halaman Tentang", galeri: "halaman Galeri", testimoni: "halaman Testimoni", portofolio: "halaman Portofolio" };

export default async function WebsiteSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const blocks = pages[section];
  if (!blocks) notFound();
  const profile = await ensureJavieraProfile();
  const full = await prisma.companyProfile.findUniqueOrThrow({
    where: { id: profile.id },
    include: {
      values: { orderBy: { sortOrder: "asc" } }, services: { orderBy: { sortOrder: "asc" } }, packages: { orderBy: { sortOrder: "asc" } },
      gallery: { orderBy: { sortOrder: "asc" } }, socials: { orderBy: { sortOrder: "asc" } }, portfolio: { orderBy: { sortOrder: "asc" } },
      testimonials: { orderBy: { sortOrder: "asc" } }, faqs: { orderBy: { sortOrder: "asc" } }, menu: { orderBy: { sortOrder: "asc" } },
    },
  });
  const lists: Record<EntityKey, Record<string, unknown>[]> = {
    values: full.values, services: full.services, packages: full.packages.map((p) => ({ ...p, benefits: Array.isArray(p.benefits) ? p.benefits : [] })),
    gallery: full.gallery, portfolio: full.portfolio, testimonials: full.testimonials, faqs: full.faqs, socials: full.socials, menu: full.menu,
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
              <h3 className="flex items-center gap-2 text-lg font-bold"><UploadCloud size={20} className="text-gold-deep" /> Unggah foto galeri</h3>
              <p className="mb-5 mt-1 text-sm text-slate-500">Pilih banyak foto sekaligus. Ukuran dikecilkan otomatis agar website tetap cepat.</p>
              <ActionForm action={uploadGallery} submitLabel="Unggah foto" pendingLabel="Mengunggah..." resetOnSuccess successMessage="Foto berhasil diunggah." className="grid gap-4">
                <input type="file" name="files" accept="image/*" multiple required className="block w-full rounded-xl border border-dashed bg-slate-50 p-5 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" />
                <label className="block text-sm font-medium">Kategori untuk semua foto ini (opsional)
                  <input name="category" maxLength={60} placeholder="Dekorasi, Akad, Resepsi" className="field mt-1.5" />
                </label>
              </ActionForm>
            </section>
          );
        }
        return <Leads key="leads" profileId={profile.id} whatsappPrefix={full.brandName} />;
      })}
    </>
  );
}

const statusLabel = { NEW: "Baru", CONTACTED: "Sudah dihubungi", CLOSED: "Selesai" } as const;
const statusTone = { NEW: "bg-gold/20 text-gold-deep", CONTACTED: "bg-sky-100 text-sky-800", CLOSED: "bg-emerald-100 text-emerald-800" } as const;

async function Leads({ profileId, whatsappPrefix }: { profileId: string; whatsappPrefix: string }) {
  const leads = await prisma.leadInquiry.findMany({ where: { profileId }, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <section className="card overflow-hidden">
      <div className="border-b bg-slate-50/70 px-4 py-4 sm:px-6">
        <h3 className="text-lg font-bold">Pesan masuk dari website</h3>
        <p className="mt-1 text-sm text-slate-500">Calon klien yang mengisi formulir konsultasi. Hubungi secepatnya, peluang terbaik ada di jam pertama.</p>
      </div>
      {leads.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-slate-500">Belum ada pesan. Formulir ada di halaman Kontak dan di bagian bawah banyak halaman.</p>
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
    </section>
  );
}
