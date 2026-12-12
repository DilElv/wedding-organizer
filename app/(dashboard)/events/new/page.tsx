import { redirect } from "next/navigation";
import { requireSession } from "@/lib/access";
import { NewProjectStep } from "@/components/admin/setup/name-step";

export const dynamic = "force-dynamic";

// Tahap 1 dari 3: nama proyek. Tahap template dan data ada di /setup/[id].
export default async function NewProjectPage() {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/events");
  return <NewProjectStep />;
}
