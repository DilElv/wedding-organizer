"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type State = { ok: boolean; message: string };

function Submit({ label, pendingLabel, className }: { label: string; pendingLabel?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={className || "btn-primary"}>
      {pending ? <><Loader2 size={15} className="animate-spin" /> {pendingLabel || "Menyimpan..."}</> : label}
    </button>
  );
}

export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel,
  className = "",
  confirm,
  submitClassName,
  successMessage = "Perubahan tersimpan.",
  resetOnSuccess = false,
}: {
  action: (formData: FormData) => Promise<void>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  confirm?: string;
  submitClassName?: string;
  successMessage?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState<State, FormData>(async (_previous, formData) => {
    try {
      await action(formData);
      return { ok: true, message: successMessage };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : "Terjadi kesalahan." };
    }
  }, { ok: false, message: "" });

  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess && state.ok) formRef.current?.reset();
  }, [resetOnSuccess, state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Submit label={submitLabel} pendingLabel={pendingLabel} className={submitClassName} />
        {state.message && (
          <p className={`inline-flex items-center gap-1.5 text-xs font-medium ${state.ok ? "text-emerald-700" : "text-rose-700"}`}>
            {state.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
