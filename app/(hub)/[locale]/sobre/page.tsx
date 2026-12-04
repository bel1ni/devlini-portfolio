import type { Metadata } from "next";
import { DadosGoogle } from "@/components/dados-google";
import { PaginaSobre } from "@/components/paginas/sobre";
import { lerIdioma, metadados, PESSOA } from "@/lib/pagina";
import { getTextos } from "@/lib/textos";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  const t = (await getTextos("sobre"))[idioma];
  return metadados(idioma, "/sobre", idioma === "en" ? "About" : "Sobre", t.apresentacao);
}

export default async function Sobre({ params }: Props) {
  const idioma = await lerIdioma(params);
  const t = (await getTextos("sobre"))[idioma];
  return (
    <>
      <PaginaSobre t={t} idioma={idioma} />
      <DadosGoogle dados={{ "@type": "ProfilePage", mainEntity: { ...PESSOA, description: t.frase } }} />
    </>
  );
}
