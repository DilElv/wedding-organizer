import "./globals.css";
import { Toaster } from "sonner";
export const metadata = { title: "BikinSaaS | Wedding Guestbook", description: "Wedding guestbook & QR check-in" };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="id"><body>{children}<Toaster richColors position="top-right" /></body></html>; }
