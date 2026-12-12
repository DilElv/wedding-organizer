import { Check } from "lucide-react";

export const SETUP_STEPS = ["Nama proyek", "Template & desain", "Data undangan"] as const;

/** Penanda 3 tahap. Tahap yang sudah dilewati bisa diklik untuk kembali. */
export function Stepper({ step, onSelect, maxStep }: { step: number; maxStep: number; onSelect?: (step: number) => void }) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto text-sm" aria-label="Tahap pembuatan proyek">
      {SETUP_STEPS.map((label, index) => {
        const value = index + 1;
        const done = value < step;
        const current = value === step;
        const reachable = Boolean(onSelect) && value <= maxStep && !current;
        const badge = <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${current ? "bg-ink text-pearl" : done ? "bg-gold text-ink" : "bg-slate-200 text-slate-500"}`}>{done ? <Check size={14} aria-hidden /> : value}</span>;
        return (
          <li key={label} className="flex shrink-0 items-center gap-2">
            {reachable
              ? <button type="button" onClick={() => onSelect?.(value)} className="flex items-center gap-2 rounded-lg px-1 py-1 font-semibold text-slate-700 hover:text-gold-deep">{badge}{label}</button>
              : <span aria-current={current ? "step" : undefined} className={`flex items-center gap-2 px-1 py-1 font-semibold ${current ? "text-ink" : "text-slate-400"}`}>{badge}{label}</span>}
            {value < SETUP_STEPS.length && <span className="h-px w-6 bg-slate-300 sm:w-10" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
