import type { NewsItem } from "./news";

// Notícias que pedem uma ação do produtor. O clima não entra aqui: vem do INMET.
// Só termos específicos: "prazo" e "obrigatório" soltos casavam com outros assuntos.
// O primeiro tipo que casar vale, então sanidade vem antes de crédito.
const TIPOS = [
  {
    label: "Alerta sanitário",
    palavras: [
      "vacina", "atualização obrigatória", "declaração obrigatória", "aftosa", "brucelose",
      "tuberculose", "gripe aviária", "influenza aviária", "febre suína", "atualização de rebanho",
      "declaração de rebanho", "guia de trânsito animal", "prazo da atualização",
      "prazo para atualização",
    ],
  },
  {
    label: "Crédito rural",
    palavras: [
      "linha de crédito", "plano safra", "pronaf", "pronamp", "financiamento", "juros",
      "crédito rural", "custeio", "subvenção", "renegociação de dívida",
    ],
  },
];

export type FeedAlert = { item: NewsItem; label: string };

/** Avisos do estado e os nacionais. Sanidade primeiro, depois os mais importantes. */
export function getAlertsForUf(news: NewsItem[], uf: string): FeedAlert[] {
  return news
    .filter((item) => item.uf === uf || item.uf === null)
    .map((item) => {
      const texto = `${item.title} ${item.description}`.toLowerCase();
      return { item, tipo: TIPOS.findIndex((t) => t.palavras.some((p) => texto.includes(p))) };
    })
    .filter(({ tipo }) => tipo >= 0)
    .sort((a, b) => a.tipo - b.tipo || b.item.impact - a.item.impact)
    .map(({ item, tipo }) => ({ item, label: TIPOS[tipo].label }));
}
