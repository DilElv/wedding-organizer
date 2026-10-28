import { KeyRound } from "lucide-react";
import { requireSession } from "@/lib/access";
import { ActionForm } from "@/components/action-form";
import { PageHeader, Panel } from "@/components/ui/kit";
import { changePassword } from "./actions";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireSession();
  return (
    <>
      <PageHeader title="Akun saya" description={`${user.name}, ${user.role === "ADMIN" ? "Admin" : "Petugas"}`} />
      <Panel title="Ganti kata sandi" description="Gunakan kata sandi yang panjang dan tidak dipakai di tempat lain." className="max-w-xl">
        <ActionForm action={changePassword} submitLabel="Simpan kata sandi baru" resetOnSuccess successMessage="Kata sandi diganti." className="grid gap-4">
          <label className="text-sm font-medium">Kata sandi saat ini<input className="field mt-1.5" name="current" type="password" autoComplete="current-password" required /></label>
          <label className="text-sm font-medium">Kata sandi baru<input className="field mt-1.5" name="next" type="password" autoComplete="new-password" minLength={10} required /><span className="mt-1 flex items-center gap-1.5 text-xs font-normal text-slate-500"><KeyRound size={13} aria-hidden /> Minimal 10 karakter.</span></label>
          <label className="text-sm font-medium">Ulangi kata sandi baru<input className="field mt-1.5" name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
        </ActionForm>
      </Panel>
    </>
  );
}
