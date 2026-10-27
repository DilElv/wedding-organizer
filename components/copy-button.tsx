"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ value, label = "Salin link", className = "" }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          window.prompt("Salin link berikut:", value);
        }
      }}
      className={className || "btn-secondary"}
    >
      {copied ? <><Check size={15} /> Tersalin</> : <><Copy size={15} /> {label}</>}
    </button>
  );
}
