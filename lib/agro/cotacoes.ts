// Cotações do topo e da barra lateral. Câmbio (dólar/euro) vem AO VIVO da
// AwesomeAPI (gratuita, sem chave). Boi e grãos são valores INDICATIVOS de
// referência do mercado físico — a fonte ao vivo (CEPEA/B3) é uma decisão em
// aberto (ver auditoria, item 01); quando escolhida, basta trocar o bloco de
// indicativos por um fetch, mantendo o mesmo formato de Quote.

export type Quote = {
  label: string;
  value: string;
  unit?: string;
  changePct: number | null; // null = sem variação (indicativo)
  indicative?: boolean;
};

function formatBRL(value: string | number, fraction = 2) {
  return `R$ ${Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  })}`;
}

export async function getCotacoes(): Promise<Quote[]> {
  const quotes: Quote[] = [];

  // Câmbio ao vivo — cacheado 15 min. Se a API falhar, segue só com os
  // indicativos (o painel nunca quebra a página).
  try {
    const res = await fetch(
      "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL",
      { next: { revalidate: 900 } }
    );

    if (res.ok) {
      const data = await res.json();

      if (data.USDBRL) {
        quotes.push({
          label: "Dólar",
          value: formatBRL(data.USDBRL.bid),
          changePct: Number.parseFloat(data.USDBRL.pctChange),
        });
      }

      if (data.EURBRL) {
        quotes.push({
          label: "Euro",
          value: formatBRL(data.EURBRL.bid),
          changePct: Number.parseFloat(data.EURBRL.pctChange),
        });
      }
    }
  } catch {
    // câmbio indisponível — segue com os indicativos
  }

  quotes.push(
    { label: "Boi gordo", value: formatBRL(350), unit: "@", changePct: null, indicative: true },
    { label: "Soja", value: formatBRL(134), unit: "sc 60kg", changePct: null, indicative: true },
    { label: "Milho", value: formatBRL(69.5), unit: "sc 60kg", changePct: null, indicative: true },
    { label: "Café", value: formatBRL(1930), unit: "sc 60kg", changePct: null, indicative: true }
  );

  return quotes;
}
