import { diaEmBrasilia } from "@/lib/datas";

// Avisos oficiais de tempo do INMET, por estado.
const INMET_URL = "https://apiprevmet3.inmet.gov.br/avisos/ativos";

const UFS: Record<string, string> = {
  Acre: "AC", Alagoas: "AL", Amapá: "AP", Amazonas: "AM", Bahia: "BA", Ceará: "CE",
  "Distrito Federal": "DF", "Espírito Santo": "ES", Goiás: "GO", Maranhão: "MA",
  "Mato Grosso": "MT", "Mato Grosso do Sul": "MS", "Minas Gerais": "MG", Pará: "PA",
  Paraíba: "PB", Paraná: "PR", Pernambuco: "PE", Piauí: "PI", "Rio de Janeiro": "RJ",
  "Rio Grande do Norte": "RN", "Rio Grande do Sul": "RS", Rondônia: "RO", Roraima: "RR",
  "Santa Catarina": "SC", "São Paulo": "SP", Sergipe: "SE", Tocantins: "TO",
};

// Do mais grave para o mais leve.
const GRAVIDADES = { "Grande Perigo": "grande", Perigo: "perigo", "Perigo Potencial": "potencial" } as const;
const ORDEM = Object.values(GRAVIDADES);

export type InmetSeverity = (typeof ORDEM)[number];

export type InmetAlert = {
  id: number;
  ufs: string[];
  event: string;
  severity: InmetSeverity;
  risks: string;
  window: string; // "hoje, das 12:00 às 18:00"
};

type Aviso = Record<"descricao" | "severidade" | "estados" | "riscos" | "inicio" | "fim", unknown> & {
  id: number;
};

// A API às vezes manda lista no lugar de texto.
const texto = (valor: unknown): string =>
  Array.isArray(valor) ? valor.map(texto).join(" ") : String(valor ?? "").trim();

/** "2026-07-23 12:00" vira "hoje, das 12:00 às 18:00" ou "23/07, das 12:00 às 18:00". */
function periodo(inicio: string, fim: string) {
  const [dia = "", hora = ""] = inicio.split(" ");
  const nome = dia === diaEmBrasilia() ? "hoje" : dia.split("-").reverse().slice(0, 2).join("/");
  const ate = fim.split(" ")[1];
  if (!hora) return nome;
  return ate ? `${nome}, das ${hora} às ${ate}` : `${nome}, a partir das ${hora}`;
}

function normalizar(aviso: Aviso): InmetAlert | null {
  const severity = GRAVIDADES[texto(aviso.severidade) as keyof typeof GRAVIDADES];
  const event = texto(aviso.descricao);
  const ufs = texto(aviso.estados).split(",").map((nome) => UFS[nome.trim()]).filter(Boolean);
  if (!severity || !event || ufs.length === 0) return null;
  return {
    id: aviso.id,
    ufs,
    event,
    severity,
    risks: texto(aviso.riscos),
    window: periodo(texto(aviso.inicio), texto(aviso.fim)),
  };
}

/** Avisos ativos, guardados por 1 hora. Se o INMET falhar, devolve lista vazia. */
export async function getInmetAlerts(): Promise<InmetAlert[]> {
  try {
    const resposta = await fetch(INMET_URL, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BELAGRO/1.0)", Accept: "application/json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    // Quando passa do limite de pedidos, responde 200 com um texto comum, e a leitura falha.
    const { hoje = [], futuro = [] }: { hoje?: Aviso[]; futuro?: Aviso[] } = await resposta.json();

    return [...hoje, ...futuro]
      .map(normalizar)
      .filter((aviso) => aviso !== null)
      .sort((a, b) => ORDEM.indexOf(a.severity) - ORDEM.indexOf(b.severity));
  } catch (erro) {
    console.warn("INMET indisponível:", erro);
    return [];
  }
}

/** Avisos de um estado. O INMET repete o mesmo aviso para várias regiões: fica um só. */
export function inmetAlertsForUf(avisos: InmetAlert[], uf: string) {
  const unicos = new Map<string, InmetAlert>();
  for (const aviso of avisos) {
    const chave = [aviso.event, aviso.severity, aviso.window, aviso.risks].join("|");
    if (aviso.ufs.includes(uf) && !unicos.has(chave)) unicos.set(chave, aviso);
  }
  return [...unicos.values()];
}
