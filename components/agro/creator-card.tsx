import Link from "next/link";
import { profile } from "@/content/site";

export default function CreatorCard() {
  return (
    <section className="cartao mt-12 flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={profile.avatar} alt="" width={96} height={96} loading="lazy" className="size-24 rounded-2xl object-cover" />
      <div>
        <h2 className="titulo-secao">Quem faz o BELAGRO</h2>
        <p className="texto-suave mt-1 leading-7">
          {profile.name}, desenvolvedora full stack. Também fiz o Belgado, aplicativo de gestão de
          rebanho.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/" className="botao">
            Ver meu portfólio
          </Link>
          <a href="https://controledegado.app" target="_blank" rel="noopener" className="botao-claro">
            Conhecer o Belgado
          </a>
        </div>
      </div>
    </section>
  );
}
