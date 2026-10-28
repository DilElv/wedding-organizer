"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} className="card w-full p-6 shadow-2xl sm:p-8">
      <h1 className="text-2xl font-bold">Selamat datang kembali</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">Masuk untuk mengelola proyek dan website.</p>
      {state.error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
      <label className="label" htmlFor="email">Email</label>
      <input id="email" className="field mb-4" name="email" type="email" autoComplete="username" required />
      <label className="label" htmlFor="password">Kata sandi</label>
      <input id="password" className="field mb-6" name="password" type="password" autoComplete="current-password" required />
      <button disabled={pending} className="btn-primary w-full !min-h-12">
        {pending ? <><Loader2 size={17} className="animate-spin" aria-hidden /> Memproses...</> : <><LogIn size={17} aria-hidden /> Masuk</>}
      </button>
      <p className="mt-5 text-center text-xs text-slate-500">Gunakan akun yang diberikan administrator.</p>
    </form>
  );
}
