import { getCotacoes } from "@/lib/agro/cotacoes";

// Bloco de cotações da barra lateral: câmbio ao vivo + referência do mercado
// físico (boi e grãos). Complementa o ticker do topo com praça e unidade.
export default async function CotacoesPanel() {
  const quotes = await getCotacoes();

  if (quotes.length === 0) return null;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Cotações
        </h2>
        <span className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-600">
          câmbio ao vivo
        </span>
      </div>

      <ul className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
        {quotes.map((quote) => {
          const up = quote.changePct !== null && quote.changePct >= 0;

          return (
            <li
              key={quote.label}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {quote.label}
                </p>
                {quote.unit && (
                  <p className="text-[11px] text-zinc-400 dark:text-zinc-600">
                    {quote.unit}
                  </p>
                )}
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {quote.value}
                </p>
                {quote.changePct !== null ? (
                  <p
                    className={`text-[11px] font-semibold tabular-nums ${
                      up
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {up ? "▲" : "▼"} {Math.abs(quote.changePct).toFixed(2)}%
                  </p>
                ) : (
                  <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-600">
                    indicativo
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
