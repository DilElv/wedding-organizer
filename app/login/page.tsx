import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink p-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_85%_0%,rgb(200_162_90/.25),transparent_65%),radial-gradient(40%_50%_at_0%_100%,rgb(168_104_93/.18),transparent_70%)]" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="font-sscript text-6xl leading-none text-gold">Javiera</p>
          <p className="mt-2 text-sm text-pearl/60">Ruang kerja wedding organizer</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
