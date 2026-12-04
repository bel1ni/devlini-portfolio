import Link from "next/link";
import { sources } from "@/lib/agro/sources";

export default function AgroHero() {
  return (
    <section className="mt-8">
      <h1 className="max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">
        O agro do Brasil, resumido todos os dias
      </h1>
      <p className="texto-suave mt-3 max-w-xl leading-7">
        Pecuária, agricultura, mercado e clima de {sources.length} fontes, com resumos por IA para
        quem produz.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/agro/briefing" className="botao">
          Ler o briefing de hoje
        </Link>
        <a href="#newsletter" className="botao-claro">
          Receber por e-mail
        </a>
      </div>
    </section>
  );
}
