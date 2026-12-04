import type { Metadata } from "next";

export const metadata: Metadata = { title: "Notícias salvas", robots: { index: false } };

export default function LayoutDasSalvas({ children }: { children: React.ReactNode }) {
  return children;
}
