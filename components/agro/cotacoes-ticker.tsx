import { getCotacoes } from "@/lib/agro/cotacoes";

// Barra fina de cotações no topo do site — a primeira coisa que o público do
// agro procura. Rola na horizontal no celular; nunca quebra a página.
export default async function CotacoesTicker() {
  const quotes = await getCotacoes();

  if (quotes.length === 0) return null;

  return (
    <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-5 overflow-x-auto px-4 py-2 text-xs sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {quotes.map((quote) => {
          const up = quote.changePct !== null && quote.changePct >= 0;

          return (
            <span
              key={quote.label}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap"
            >
              <span className="font-medium text-zinc-500 dark:text-zinc-400">
                {quote.label}
              </span>
              <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {quote.value}
              </span>
              {quote.changePct !== null ? (
                <span
                  className={`font-semibold tabular-nums ${
                    up
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {up ? "▲" : "▼"} {Math.abs(quote.changePct).toFixed(2)}%
                </span>
              ) : (
                <span className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-600">
                  ref.
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
