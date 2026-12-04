import { getCotacoes, type Quote } from "@/lib/agro/cotacoes";

function Variacao({ pct }: { pct: number | null }) {
  if (pct === null) return <span className="texto-suave text-sm">referência</span>;
  const subiu = pct >= 0;
  return (
    <span
      className={`text-sm font-semibold ${
        subiu ? "text-emerald-800 dark:text-emerald-400" : "text-red-700 dark:text-red-400"
      }`}
    >
      {subiu ? "▲" : "▼"} {Math.abs(pct).toFixed(2).replace(".", ",")}%
    </span>
  );
}

const Valor = ({ quote }: { quote: Quote }) => <b className="tabular-nums">{quote.value}</b>;

/** Faixa de cotações no topo do site. */
export async function CotacoesTicker() {
  return (
    <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <ul className="mx-auto flex w-full max-w-6xl gap-6 overflow-x-auto px-4 py-2 text-sm [scrollbar-width:none] sm:px-6">
        {(await getCotacoes()).map((quote) => (
          <li key={quote.label} className="flex shrink-0 items-center gap-1.5">
            {quote.label} <Valor quote={quote} /> <Variacao pct={quote.changePct} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cotações da barra lateral, com a unidade de cada produto. */
export async function CotacoesPanel() {
  return (
    <section className="cartao p-5">
      <h2 className="titulo-secao">Cotações</h2>
      <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
        {(await getCotacoes()).map((quote) => (
          <li key={quote.label} className="flex items-center justify-between gap-3 py-2.5">
            <span>
              {quote.label}
              {quote.unit && <span className="texto-suave block text-sm">{quote.unit}</span>}
            </span>
            <span className="text-right">
              <Valor quote={quote} />
              <br />
              <Variacao pct={quote.changePct} />
            </span>
          </li>
        ))}
      </ul>
      <p className="texto-suave mt-2 text-sm">
        Dólar e euro são atualizados a cada 15 minutos. Boi e grãos são valores de referência.
      </p>
    </section>
  );
}
