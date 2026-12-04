import type { Metadata } from "next";
import { archivo } from "@/lib/fontes";
import "../globals.css";
import "../hub.css";
import "./painel.css";

export const metadata: Metadata = { title: "Painel DEVLINI", robots: { index: false, follow: false } };

export default function LayoutDoPainel({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body className="hub">{children}</body>
    </html>
  );
}
