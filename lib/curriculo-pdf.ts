import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { contato } from "@/content/curriculo";
import type { Locale } from "@/i18n/routing";
import { getTextos } from "@/lib/textos";

// Fontes fixas da Archivo. A variável do site deixaria o arquivo pesado.
const fonte = (nome: string) => path.join(process.cwd(), "app/fontes", `archivo-${nome}.ttf`);
const NORMAL = fonte("normal");
const FORTE = fonte("forte");
const TITULO = fonte("titulo");

const TINTA = "#012340";
const PETROLEO = "#1d5273";
const MARGEM = 40;
const LARGURA = 595.28 - 2 * MARGEM;

type Trecho = { texto: string; fonte?: string; cor?: string; link?: string };
type Formato = { tamanho?: number; recuo?: number; depois?: number };

/** PDF do currículo, com o mesmo texto da página. */
export async function responderPdf(idioma: Locale) {
  const c = (await getTextos("curriculo"))[idioma];
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 31, bottom: 30, left: MARGEM, right: MARGEM },
    font: NORMAL,
    lang: idioma === "en" ? "en" : "pt-BR",
    info: { Title: `${contato.nome}, ${c.cargo}`, Author: contato.nome },
  });
  const pedacos: Buffer[] = [];
  doc.on("data", (pedaco) => pedacos.push(pedaco));

  /** Escreve um parágrafo, que pode ter partes em negrito, em outra cor ou com link. */
  function escrever(trechos: Trecho[], { tamanho = 10, recuo = 0, depois = 0 }: Formato = {}) {
    trechos.forEach((t, i) => {
      doc.font(t.fonte ?? NORMAL, tamanho).fillColor(t.cor ?? TINTA);
      const formato = {
        width: LARGURA - recuo,
        lineGap: tamanho * 0.35,
        continued: i < trechos.length - 1,
        link: t.link ?? null,
      };
      if (i === 0) doc.text(t.texto, MARGEM + recuo, doc.y, formato);
      else doc.text(t.texto, formato);
    });
    doc.y += depois;
  }

  function titulo(texto: string) {
    doc.y += 9;
    escrever([{ texto, fonte: TITULO }], { tamanho: 12 });
    doc.moveTo(MARGEM, doc.y).lineTo(MARGEM + LARGURA, doc.y).lineWidth(1.2).stroke("#7bbadb");
    doc.y += 6;
  }

  function item({ nome, texto, tec, url }: { nome: string; texto: string; tec: string; url?: string }) {
    const trechos: Trecho[] = [
      { texto: nome, fonte: FORTE, link: url || undefined },
      { texto: ": ", fonte: FORTE },
      { texto: `${texto} ` },
      { texto: tec, cor: PETROLEO },
    ];
    // O item inteiro vai para a página seguinte quando não cabe (até três linhas).
    if (doc.y + 45 > doc.page.height - doc.page.margins.bottom) doc.addPage();
    doc.roundedRect(MARGEM, doc.y + 4.2, 7.4, 3.1, 1.5).fill("#5a98bf");
    escrever(trechos, { recuo: 13, depois: 3 });
  }

  escrever([{ texto: contato.nome, fonte: TITULO }], { tamanho: 23, depois: -5 });
  escrever([{ texto: c.cargo, fonte: FORTE, cor: PETROLEO }], { tamanho: 11.5, depois: 2 });
  escrever(
    [
      { texto: c.local },
      ...[{ texto: contato.email, url: `mailto:${contato.email}` }, ...contato.links].flatMap((l) => [
        { texto: "    " },
        { texto: l.texto, link: l.url },
      ]),
    ],
    { tamanho: 9.5, depois: 6 },
  );
  escrever([{ texto: c.resumo }], { tamanho: 10.4 });

  titulo(c.titulos.experiencia);
  escrever([{ texto: `${c.emprego.cargo}, ${c.emprego.empresa}`, fonte: FORTE }], { tamanho: 10.5 });
  escrever([{ texto: c.emprego.periodo, cor: PETROLEO }]);
  escrever([{ texto: c.emprego.sobre }], { depois: 3 });
  c.trabalhos.forEach(item);

  titulo(c.titulos.projetos);
  c.projetos.forEach(item);

  titulo(c.titulos.competencias);
  for (const { grupo, itens } of c.competencias) escrever([{ texto: `${grupo}: `, fonte: FORTE }, { texto: itens }]);

  titulo(c.titulos.formacao);
  for (const texto of c.formacao) escrever([{ texto }]);

  const pronto = new Promise((ok) => doc.on("end", ok));
  doc.end();
  await pronto;
  return new Response(new Uint8Array(Buffer.concat(pedacos)), { headers: { "content-type": "application/pdf" } });
}
