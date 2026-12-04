import { Campo, Formulario } from "@/components/formulario";
import type { Locale } from "@/i18n/routing";
import { comentar } from "@/lib/acoes";
import type { Comentario } from "@/lib/blog";
import { formatarData } from "@/lib/datas";

const TEXTOS = {
  pt: { titulo: "Comentários", nome: "Seu nome", texto: "Comentário", botao: "Comentar" },
  en: { titulo: "Comments", nome: "Your name", texto: "Comment", botao: "Comment" },
};

export function Comentarios({
  slug,
  comentarios,
  idioma,
}: {
  slug: string;
  comentarios: Comentario[];
  idioma: Locale;
}) {
  const t = TEXTOS[idioma];
  return (
    <section>
      <h2>{t.titulo}</h2>
      <ul className="linhas">
        {comentarios.map((c) => (
          <li key={c.id}>
            <b>{c.author_name}</b>
            <span className="dica !mt-0">{formatarData(c.created_at, undefined, idioma)}</span>
            <p className="mt-2 whitespace-pre-line">{c.body}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Formulario acao={comentar.bind(null, slug)} idioma={idioma} botao={t.botao}>
          <Campo nome={t.nome}>
            <input name="nome" required maxLength={60} autoComplete="name" className="campo" />
          </Campo>
          <Campo nome={t.texto}>
            <textarea name="texto" required maxLength={2000} rows={3} className="campo py-2.5" />
          </Campo>
        </Formulario>
      </div>
    </section>
  );
}
