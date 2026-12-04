import { DadosGoogle } from "@/components/dados-google";
import { PaginaInicio } from "@/components/paginas/inicio";
import { anunciosNoAr } from "@/lib/anuncios";
import { lerIdioma, PESSOA } from "@/lib/pagina";
import { getTextos } from "@/lib/textos";

// O painel atualiza o site na hora. O prazo serve para os anúncios saírem sozinhos.
export const revalidate = 300;

export default async function Inicio({ params }: { params: Promise<{ locale: string }> }) {
  const idioma = await lerIdioma(params);
  const [textos, curriculo, anuncios] = await Promise.all([
    getTextos("inicio"),
    getTextos("curriculo"),
    anunciosNoAr(),
  ]);
  const t = textos[idioma];

  return (
    <>
      <PaginaInicio t={t} competencias={curriculo[idioma].competencias} idioma={idioma}>
        {anuncios.length > 0 && (
          <section className="faixa sec patrocinio">
            <h2>{idioma === "en" ? "Sponsored" : "Patrocinado"}</h2>
            <div className="linhas grid gap-x-8 sm:grid-cols-3">
              {anuncios.map((a) => (
                <a key={a.id} href={a.url ?? "#"} target="_blank" rel="sponsored noopener">
                  {a.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.image_url} alt="" loading="lazy" className="mb-4 size-24 rounded-2xl object-cover" />
                  )}
                  <b>{a.title}</b>
                  <span>{a.description}</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </PaginaInicio>
      <DadosGoogle dados={{ ...PESSOA, jobTitle: curriculo[idioma].emprego.cargo, description: t.sou }} />
    </>
  );
}
