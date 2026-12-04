import type { Metadata } from "next";
import { profile, socialLinks } from "@/content/site";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com o BELAGRO: dúvidas, sugestões, parcerias ou remoção de conteúdo.",
  alternates: { canonical: "/agro/contato" },
};

export default function ContatoPage() {
  return (
    <div className="prosa">
      <h1>Fale com o BELAGRO</h1>
      <p>
        Para dúvidas, sugestões e parcerias, escreva para{" "}
        <a href={`mailto:${profile.email}`}>{profile.email}</a>.
      </p>

      <h2>Redes sociais</h2>
      <ul className="mt-4 space-y-2">
        {socialLinks.map((s) => (
          <li key={s.url}>
            <a href={s.url}>{s.label}</a>
          </li>
        ))}
      </ul>

      <h2>Fontes e direitos autorais</h2>
      <p>
        O BELAGRO resume notícias de outros veículos, sempre com crédito e link para a matéria. Se
        você representa um veículo e quer mudar ou remover algum conteúdo, escreva para o mesmo
        e-mail.
      </p>
    </div>
  );
}
