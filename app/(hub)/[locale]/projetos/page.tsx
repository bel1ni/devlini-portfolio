import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { lerIdioma, metadados } from "@/lib/pagina";
import { getProjetos, SITUACAO } from "@/lib/projetos";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 3600;

const TEXTOS = {
  pt: {
    titulo: "Projetos",
    texto: "Produtos que criei, por dentro: o problema, a solução, o que eu fiz e o resultado.",
    nada: "Em breve.",
  },
  en: {
    titulo: "Projects",
    texto: "Products I created, from the inside: the problem, the solution, what I did and the result.",
    nada: "Coming soon.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  return metadados(idioma, "/projetos", TEXTOS[idioma].titulo, TEXTOS[idioma].texto);
}

export default async function Projetos({ params }: Props) {
  const idioma = await lerIdioma(params);
  const t = TEXTOS[idioma];
  const projetos = await getProjetos(idioma);

  return (
    <div className="pag">
      <h1>{t.titulo}</h1>
      <p className="lead">{t.texto}</p>
      {projetos.length === 0 && <p className="mt-12">{t.nada}</p>}
      <div className="mt-12 grid gap-6">
        {projetos.map((p) => (
          <Link
            key={p.slug}
            href={`/projetos/${p.slug}`}
            className="group grid items-center gap-x-10 gap-y-6 rounded-[28px] bg-(--gelo) p-5 transition-colors duration-300 hover:bg-(--ceu) sm:p-8 md:grid-cols-2"
          >
            <div>
              <h2>{p.name}</h2>
              <p className="mt-3">{p.summary}</p>
              <p className="tec mt-4">
                {SITUACAO[p.status][idioma]}. {p.tech.join(", ")}
              </p>
            </div>
            {p.cover_url && (
              <div className="overflow-hidden rounded-2xl md:order-first">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.cover_url}
                  alt=""
                  loading="lazy"
                  className="w-full transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
