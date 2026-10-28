"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

// Tombol aksi kecil (naik/turun, tampil/sembunyi, hapus) yang memanggil server action dan melaporkan hasilnya lewat toast.
export function RowAction({
  action, fields, label, children, confirm, tone = "neutral", className = "",
}: {
  action: (form: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: string;
  children: React.ReactNode;
  confirm?: string;
  tone?: "neutral" | "danger" | "active";
  className?: string;
}) {
  const [pending, start] = useTransition();
  const tones = {
    neutral: "text-slate-600 hover:bg-slate-100",
    danger: "text-rose-600 hover:bg-rose-50",
    active: "bg-gold/20 text-gold-deep hover:bg-amber-200",
  };
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={pending}
      className={`grid h-10 w-10 place-items-center rounded-lg transition-colors disabled:opacity-50 ${tones[tone]} ${className}`}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        const form = new FormData();
        for (const [key, value] of Object.entries(fields)) form.set(key, value);
        start(async () => {
          try {
            await action(form);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Terjadi kesalahan.");
          }
        });
      }}
    >
      {pending ? <Loader2 size={17} className="animate-spin" /> : children}
    </button>
  );
}
