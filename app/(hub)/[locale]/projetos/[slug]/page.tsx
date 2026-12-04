import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DadosGoogle } from "@/components/dados-google";
import { PaginaProjeto } from "@/components/paginas/projeto";
import { SITE_URL } from "@/content/site";
import { lerIdioma, metadados, PESSOA } from "@/lib/pagina";
import { getProjetos } from "@/lib/projetos";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProjetos("pt")).map(({ slug }) => ({ slug }));
}

async function ler(params: Props["params"]) {
  const idioma = await lerIdioma(params);
  const { slug } = await params;
  const projeto = (await getProjetos(idioma)).find((p) => p.slug === slug);
  if (!projeto) notFound();
  return { idioma, projeto };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { idioma, projeto } = await ler(params);
  return metadados(idioma, `/projetos/${projeto.slug}`, projeto.name, projeto.summary ?? "", projeto.cover_url);
}

export default async function Projeto({ params }: Props) {
  const { idioma, projeto } = await ler(params);
  return (
    <>
      <PaginaProjeto p={projeto} idioma={idioma} />
      <DadosGoogle
        dados={{
          "@type": "CreativeWork",
          name: projeto.name,
          description: projeto.summary,
          url: `${SITE_URL}/projetos/${projeto.slug}`,
          image: projeto.cover_url ?? undefined,
          author: PESSOA,
        }}
      />
    </>
  );
}
