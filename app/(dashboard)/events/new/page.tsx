import { redirect } from "next/navigation";
import { requireSession } from "@/lib/access";
import { PRESETS, TEMPLATE_KEYS } from "@/components/invitation/presets";
import { googleFontsHref } from "@/components/invitation/design";
import { TemplateWizard, type TemplateCardInfo } from "@/components/admin/invite/template-wizard";
import { AutoFlexForm } from "@/components/admin/invite/auto-flex-form";
import { isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";

export const dynamic = "force-dynamic";

const ALIASES: Record<string, string> = {
  ROYAL_JAVANESE: "Enchanted Java",
  MINANGKABAU: "Royal Maroon",
  GARDEN_ROMANCE: "Rustic Botanical",
  SUNDANESE: "Classic Sage",
  MINIMALIST_LUXE: "Modern Minimalist",
};

function categoryFor(key: string, tags: string[]) {
  if (/JAVANESE|JAVA|JAWA/.test(key)) return "Enchanted Java";
  if (/MINANG|ROYAL|BETAWI/.test(key)) return "Royal & Maroon";
  if (/BOTANICAL|GARDEN|FLORAL|BLOOM/.test(key) || tags.some((tag) => /floral|garden|botanical/i.test(tag))) return "Rustic Botanical";
  if (/SUNDANESE|SAGE/.test(key)) return "Classic Sage";
  if (/MINIMAL|EDITORIAL|NOIR/.test(key)) return "Modern Minimalist";
  return "Wedding Nusantara";
}

export default async function NewInvitationPage({ searchParams }: { searchParams: Promise<{ catalog?: string }> }) {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/events");
  if ((await searchParams).catalog !== "legacy") return <AutoFlexForm/>;

  const templates: TemplateCardInfo[] = TEMPLATE_KEYS.filter((key) => !isAutoFlexKey(key)).map((key) => {
    const preset = PRESETS[key];
    return {
      key,
      title: ALIASES[key] ?? preset.label,
      label: preset.label,
      category: categoryFor(key, preset.tags),
      mood: preset.mood,
      tags: preset.tags,
      palette: preset.design.palette,
      fonts: preset.design.fonts,
      coverVariant: preset.sections[0]?.variant ?? "frame",
    };
  });

  return <TemplateWizard templates={templates} />;
}
