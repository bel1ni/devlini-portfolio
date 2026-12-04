import type { Metadata } from "next";
import { PaginaCurriculo } from "@/components/paginas/curriculo";
import { lerIdioma, metadados } from "@/lib/pagina";
import { getTextos } from "@/lib/textos";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  const c = (await getTextos("curriculo"))[idioma];
  return metadados(idioma, "/curriculo", idioma === "en" ? "Résumé" : "Currículo", c.resumo);
}

export default async function Curriculo({ params }: Props) {
  const idioma = await lerIdioma(params);
  return <PaginaCurriculo c={(await getTextos("curriculo"))[idioma]} idioma={idioma} />;
}
