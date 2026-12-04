import type { Metadata } from "next";
import { Copiar } from "@/components/copiar";
import { SITE_URL } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { lerIdioma, metadados } from "@/lib/pagina";

type Props = { params: Promise<{ locale: string }> };

const TEXTOS = {
  pt: {
    titulo: "Assine o blog",
    texto: "Cada post novo chega sozinho no seu leitor de RSS.",
    passos: ["Escolha um leitor", "Copie o endereço", "Cole no leitor, em nova assinatura"],
    copiar: ["Copiar endereço", "Copiado"],
    volta: "Todos os posts",
  },
  en: {
    titulo: "Subscribe to the blog",
    texto: "Every new post shows up in your RSS reader by itself.",
    passos: ["Pick a reader", "Copy the address", "Paste it in the reader as a new subscription"],
    copiar: ["Copy address", "Copied"],
    volta: "All posts",
  },
};

const LEITORES = [
  ["Feedly", "https://feedly.com"],
  ["Inoreader", "https://www.inoreader.com"],
  ["NetNewsWire", "https://netnewswire.com"],
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  return metadados(idioma, "/blog/rss", TEXTOS[idioma].titulo, TEXTOS[idioma].texto);
}

export default async function Assinar({ params }: Props) {
  const idioma = await lerIdioma(params);
  const t = TEXTOS[idioma];
  const feed = `${SITE_URL}/feed.xml`;

  return (
    <div className="pag estreita">
      <Link className="volta" href="/blog">
        {t.volta}
      </Link>
      <h1>{t.titulo}</h1>
      <p className="lead">{t.texto}</p>
      <ol className="linhas">
        <li>
          <b>{t.passos[0]}</b>
          <p className="acoes !mt-3">
            {LEITORES.map(([nome, url]) => (
              <a key={url} className="bt vazio" href={url} target="_blank" rel="noopener">
                {nome}
              </a>
            ))}
          </p>
        </li>
        <li>
          <b>{t.passos[1]}</b>
          <span className="mb-3 break-all">{feed}</span>
          <Copiar texto={feed} copiar={t.copiar[0]} copiado={t.copiar[1]} />
        </li>
        <li>
          <b>{t.passos[2]}</b>
        </li>
      </ol>
    </div>
  );
}
