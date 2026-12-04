"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getAlertsForUf } from "@/lib/agro/alerts";
import { inmetAlertsForUf, type InmetAlert } from "@/lib/agro/inmet";
import { getLidas } from "@/lib/agro/lidas";
import type { NewsItem } from "@/lib/agro/news";
import { formatarData, haQuantoTempo } from "@/lib/datas";
import AlertBanner from "./alert-banner";
import NewsCard from "./news-card";
import { useSalvas } from "./salvas";

const CATEGORIAS = [
  "Todas", "Pecuária", "Agricultura", "Mercado", "Clima", "Sanidade", "Política Agro", "AgTech",
  "Sustentabilidade", "Agronegócio",
];
const POR_PAGINA = 20;
const CHAVE_UF = "belagro:uf";

const simples = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Lê a busca do endereço. Separado para o resto do feed já vir pronto do servidor. */
function LerBusca({ aoMudar }: { aoMudar: (busca: string) => void }) {
  const busca = useSearchParams().get("q") ?? "";
  useEffect(() => aoMudar(busca), [busca, aoMudar]);
  return null;
}

export default function NewsFeedClient({
  news,
  inmetAlerts,
}: {
  news: NewsItem[];
  inmetAlerts: InmetAlert[];
}) {
  const [categoria, setCategoria] = useState("Todas");
  const [uf, setUf] = useState("");
  const [busca, setBusca] = useState("");
  const [quantas, setQuantas] = useState(POR_PAGINA);
  const [lidas, setLidas] = useState<string[]>([]);
  const [montado, setMontado] = useState(false);
  const { salvas, alternar } = useSalvas();

  const ufs = [...new Set(news.map((item) => item.uf).filter((s) => s !== null))].sort();

  useEffect(() => {
    setMontado(true);
    setLidas(getLidas());
    setUf(localStorage.getItem(CHAVE_UF)?.replace("Todos", "") ?? "");
  }, []);

  // Um estado guardado pode não ter notícia hoje.
  const ufAtual = ufs.includes(uf) ? uf : "";
  const termo = simples(busca);
  const filtradas = news.filter(
    (item) =>
      (categoria === "Todas" || item.category === categoria) &&
      (!ufAtual || item.uf === ufAtual) &&
      (!termo ||
        simples(`${item.title} ${item.description} ${item.category} ${item.source}`).includes(termo)),
  );

  // As lidas que não foram salvas descem. O resto segue da mais recente para a mais antiga.
  const desce = (item: NewsItem) => Number(lidas.includes(item.id) && !salvas.includes(item.id));
  const visiveis = filtradas.sort((a, b) => desce(a) - desce(b)).slice(0, quantas);

  const cartao = (item: NewsItem, grande = false) => (
    <NewsCard
      key={item.id}
      news={item}
      // "há 2 horas" muda a cada minuto, então o servidor manda só o dia.
      quando={
        montado
          ? haQuantoTempo(item.publishedAt)
          : formatarData(item.publishedAt, { day: "2-digit", month: "2-digit" })
      }
      lida={lidas.includes(item.id)}
      salva={salvas.includes(item.id)}
      aoSalvar={() => alternar(item)}
      grande={grande}
    />
  );

  return (
    <>
      <Suspense>
        <LerBusca aoMudar={setBusca} />
      </Suspense>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="titulo-secao">{busca ? `Busca: ${busca}` : "Últimas notícias"}</h2>
        {ufs.length > 0 && (
          <label className="texto-suave flex items-center gap-2 text-sm">
            Estado
            <select
              value={ufAtual}
              onChange={(e) => {
                setUf(e.target.value);
                setQuantas(POR_PAGINA);
                localStorage.setItem(CHAVE_UF, e.target.value);
              }}
              className="campo w-auto"
            >
              <option value="">Todos</option>
              {ufs.map((sigla) => (
                <option key={sigla}>{sigla}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIAS.map((nome) => (
          <button
            key={nome}
            type="button"
            aria-pressed={categoria === nome}
            onClick={() => {
              setCategoria(nome);
              setQuantas(POR_PAGINA);
            }}
            className={`min-h-11 rounded-full border px-3 sm:px-4 text-sm font-medium transition ${
              categoria === nome
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            }`}
          >
            {nome}
          </button>
        ))}
      </div>

      {ufAtual && (
        <AlertBanner
          uf={ufAtual}
          inmetAlerts={inmetAlertsForUf(inmetAlerts, ufAtual)}
          newsAlerts={getAlertsForUf(news, ufAtual).slice(0, 4)}
        />
      )}

      {visiveis.length === 0 ? (
        <p className="cartao texto-suave mt-6 p-8 text-center">
          {news.length === 0
            ? "As notícias estão fora do ar agora. Volte em alguns minutos."
            : "Nenhuma notícia com esses filtros."}
        </p>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {visiveis.map((item, i) => cartao(item, i === 0))}
        </div>
      )}

      {visiveis.length < filtradas.length && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setQuantas(quantas + POR_PAGINA)} className="botao-claro">
            Carregar mais notícias
          </button>
        </div>
      )}
    </>
  );
}
