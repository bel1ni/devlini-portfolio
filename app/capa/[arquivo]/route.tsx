import { ImageResponse } from "next/og";
import { profile } from "@/content/site";
import { D } from "@/lib/logo";

// Imagem que aparece quando alguém compartilha um link do site.
const HUB = { fundo: "#012340", claro: "#7bbadb", titulo: profile.name, endereco: "devlini.com" };
const CAPAS: Record<string, typeof HUB & { texto: string }> = {
  "pt.png": { ...HUB, texto: "Desenvolvedora full stack e IA aplicada" },
  "en.png": { ...HUB, texto: "Full stack developer and applied AI" },
  "agro.png": {
    fundo: "#064e3b",
    claro: "#6ee7b7",
    titulo: "BELAGRO",
    texto: "O agro do Brasil, resumido todos os dias",
    endereco: "devlini.com/agro",
  },
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(CAPAS).map((arquivo) => ({ arquivo }));

export async function GET(_: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const capa = CAPAS[(await params).arquivo];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 80,
          background: capa.fundo,
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>{capa.titulo}</div>
          <div style={{ marginTop: 20, fontSize: 32, color: capa.claro }}>{capa.texto}</div>
          <div style={{ marginTop: 40, fontSize: 26 }}>{capa.endereco}</div>
        </div>
        <svg viewBox="24 44 168 168" width={280} height={280}>
          <path fill={capa.claro} d={D} />
        </svg>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
