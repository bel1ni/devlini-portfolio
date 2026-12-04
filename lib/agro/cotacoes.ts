export type Quote = {
  label: string;
  value: string;
  unit?: string;
  changePct: number | null; // null = valor de referência, sem variação
};

const reais = (valor: number | string) =>
  Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Valores fixos de referência. A fonte automática (CEPEA ou B3) ainda não foi escolhida.
const REFERENCIA: Quote[] = [
  { label: "Boi gordo", value: reais(350), unit: "arroba", changePct: null },
  { label: "Soja", value: reais(134), unit: "saca de 60 kg", changePct: null },
  { label: "Milho", value: reais(69.5), unit: "saca de 60 kg", changePct: null },
  { label: "Café", value: reais(1930), unit: "saca de 60 kg", changePct: null },
];

/** Dólar e euro ao vivo (AwesomeAPI) e os produtos de referência. */
export async function getCotacoes(): Promise<Quote[]> {
  try {
    const resposta = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL", {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(5000),
    });
    const { USDBRL, EURBRL } = await resposta.json();
    return [
      { label: "Dólar", value: reais(USDBRL.bid), changePct: Number(USDBRL.pctChange) },
      { label: "Euro", value: reais(EURBRL.bid), changePct: Number(EURBRL.pctChange) },
      ...REFERENCIA,
    ];
  } catch {
    return REFERENCIA; // câmbio fora do ar
  }
}
