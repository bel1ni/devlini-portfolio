import Link from "next/link";
import type { FeedAlert } from "@/lib/agro/alerts";
import type { InmetAlert, InmetSeverity } from "@/lib/agro/inmet";

const GRAVIDADE: Record<InmetSeverity, string> = {
  grande: "Grande perigo",
  perigo: "Perigo",
  potencial: "Perigo potencial",
};

/** Avisos do estado escolhido: clima vem do INMET; sanidade e crédito, das notícias. */
export default function AlertBanner({
  uf,
  inmetAlerts,
  newsAlerts,
}: {
  uf: string;
  inmetAlerts: InmetAlert[];
  newsAlerts: FeedAlert[];
}) {
  if (inmetAlerts.length + newsAlerts.length === 0) return null;

  return (
    <section className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
      <h2 className="titulo-secao">Avisos para {uf}</h2>
      <ul className="mt-2 divide-y divide-amber-200 dark:divide-amber-500/20">
        {inmetAlerts.map((aviso) => (
          <li key={aviso.id}>
            <a href="https://alertas.inmet.gov.br" target="_blank" rel="noopener" className="group block py-3">
              <b className="group-hover:underline">{aviso.event}</b>
              <span className="texto-suave block text-sm leading-6">
                {GRAVIDADE[aviso.severity]}, {aviso.window}. {aviso.risks}
              </span>
            </a>
          </li>
        ))}
        {newsAlerts.map(({ item, label }) => (
          <li key={item.id}>
            <Link href={`/agro/news/${item.id}`} prefetch={false} className="group block py-3">
              <b className="group-hover:underline">{item.title}</b>
              <span className="texto-suave block text-sm leading-6">
                {label}, {item.source}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
