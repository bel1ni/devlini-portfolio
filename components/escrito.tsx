import { Fragment, type ReactNode } from "react";

const PARTES =
  /(!?\[[^\]]*\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/;
const SEGURO = /^(https?:\/\/|mailto:|\/|#)/;

/** Formatação dentro da linha: links, imagens, negrito, itálico e código. */
function naLinha(texto: string): ReactNode[] {
  return texto.split(PARTES).map((parte, i) => {
    if (i % 2 === 0) return parte;
    const [, imagem, rotulo, url] = /^(!?)\[([^\]]*)\]\(([^)]+)\)$/.exec(parte) ?? [];
    if (url && !SEGURO.test(url)) return rotulo;
    // eslint-disable-next-line @next/next/no-img-element
    if (url && imagem) return <img key={i} src={url} alt={rotulo} loading="lazy" />;
    if (url || parte.startsWith("http")) {
      const destino = url ?? parte;
      const fora = destino.startsWith("http");
      return (
        <a key={i} href={destino} {...(fora && { target: "_blank", rel: "noopener" })}>
          {url ? rotulo : parte}
        </a>
      );
    }
    if (parte.startsWith("**")) return <b key={i}>{parte.slice(2, -2)}</b>;
    if (parte.startsWith("*")) return <i key={i}>{parte.slice(1, -1)}</i>;
    return <code key={i}>{parte.slice(1, -1)}</code>;
  });
}

const comQuebras = (linhas: string[]) =>
  linhas.map((linha, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {naLinha(linha)}
    </Fragment>
  ));

const itens = (linhas: string[]) => linhas.map((linha, i) => <li key={i}>{naLinha(linha)}</li>);

// Começo da linha que define cada tipo de bloco, e como o bloco aparece.
const BLOCOS: [RegExp, (linhas: string[]) => ReactNode][] = [
  [/^###\s+/, (l) => l.map((x, i) => <h3 key={i}>{naLinha(x)}</h3>)],
  [/^##?\s+/, (l) => l.map((x, i) => <h2 key={i}>{naLinha(x)}</h2>)],
  [/^[-*]\s+/, (l) => <ul>{itens(l)}</ul>],
  [/^\d+[.)]\s+/, (l) => <ol>{itens(l)}</ol>],
  [/^>\s?/, (l) => <blockquote>{comQuebras(l)}</blockquote>],
  [/^/, (l) => <p>{comQuebras(l)}</p>],
];

/**
 * Texto escrito no painel, com formatação simples:
 * ## título, **negrito**, *itálico*, - lista, > citação, `código`, [link](url) e ![imagem](url).
 */
export function Escrito({ texto }: { texto: string }) {
  const saida: ReactNode[] = [];

  // Trechos entre ``` são código e ficam como foram escritos.
  texto.replace(/\r/g, "").split(/^```.*\n([\s\S]*?)^```$/m).forEach((trecho, n) => {
    if (n % 2 === 1) {
      saida.push(
        <pre key={saida.length}>
          <code>{trecho}</code>
        </pre>,
      );
      return;
    }
    let atual = -1;
    let linhas: string[] = [];
    const fechar = () => {
      if (linhas.length) saida.push(<Fragment key={saida.length}>{BLOCOS[atual][1](linhas)}</Fragment>);
      linhas = [];
    };
    for (const linha of trecho.split("\n")) {
      const tipo = linha.trim() ? BLOCOS.findIndex(([inicio]) => inicio.test(linha)) : -1;
      if (tipo !== atual) fechar();
      atual = tipo;
      if (tipo >= 0) linhas.push(linha.replace(BLOCOS[tipo][0], ""));
    }
    fechar();
  });

  return <div className="escrito">{saida}</div>;
}
