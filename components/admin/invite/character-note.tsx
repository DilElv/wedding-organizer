"use client";

import { useId, useState } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function CharacterNote({ value, ideal, id }: { value: string; ideal: number; id?: string }) {
  const count = Array.from(value).length;
  const warning = count > ideal;
  return <span id={id} aria-live="polite" className={`block text-xs font-normal leading-5 ${warning ? "text-amber-800" : "text-slate-500"}`}>
    Ideal: maks. {ideal} karakter · {count}/{ideal}
    {warning && <span className="block font-medium">Melebihi panjang ideal. Teks tetap disimpan utuh dan akan turun baris; periksa pratinjau.</span>}
  </span>;
}

/** Uncontrolled form-friendly counterpart, including the create-event form. */
export function GuidedInput({ ideal, ...props }: InputHTMLAttributes<HTMLInputElement> & { ideal: number }) {
  const [value, setValue] = useState(String(props.defaultValue ?? ""));
  const note = useId();
  return <><input {...props} aria-describedby={note} onChange={e => { setValue(e.target.value); props.onChange?.(e); }} /><CharacterNote id={note} value={String(props.value ?? value)} ideal={ideal} /></>;
}

export function GuidedTextarea({ ideal, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { ideal: number }) {
  const [value, setValue] = useState(String(props.defaultValue ?? ""));
  const note = useId();
  return <><textarea {...props} aria-describedby={note} onChange={e => { setValue(e.target.value); props.onChange?.(e); }} /><CharacterNote id={note} value={String(props.value ?? value)} ideal={ideal} /></>;
}
