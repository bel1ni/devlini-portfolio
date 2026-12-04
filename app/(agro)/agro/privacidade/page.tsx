import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Quais dados o devlini.com e o BELAGRO guardam, e para quê.",
  alternates: { canonical: "/agro/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <div className="prosa">
      <h1>Política de privacidade</h1>
      <p>
        O devlini.com, com o portal de notícias BELAGRO, é um projeto independente de Mariane Belini.
        Esta página diz quais dados o site guarda e para quê.
      </p>

      <h2>O que o site guarda</h2>
      <p>Seu e-mail, se você se inscrever no briefing diário. Todo e-mail tem um link para sair.</p>
      <p>
        Seu nome e e-mail do Google, se você entrar para salvar notícias, e a lista das que salvou.
      </p>
      <p>O nome e o texto que você escrever em um comentário do blog, que ficam públicos.</p>
      <p>Os dados que você enviar no formulário de anúncio, vistos só pela Mariane.</p>

      <h2>O que fica só no seu navegador</h2>
      <p>
        O tema claro ou escuro, o estado e a cidade que você escolheu e as notícias que já leu. O site
        não pede a sua localização: para mostrar o clima, ele consulta a cidade que você digitar no
        serviço Open-Meteo.
      </p>

      <h2>Perguntas para a IA</h2>
      <p>
        O que você pergunta sobre uma notícia é enviado a um serviço de inteligência artificial para
        gerar a resposta. O site não guarda a conversa. Não escreva dados pessoais ali.
      </p>

      <h2>Cookies e publicidade</h2>
      <p>
        O site pode mostrar anúncios do Google AdSense. O Google e os parceiros dele usam cookies para
        escolher anúncios com base nas suas visitas a este e a outros sites. Você pode desligar isso
        nas <a href="https://adssettings.google.com">configurações de anúncios do Google</a>. O site
        também mede a audiência, para saber quais páginas são visitadas.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Pela Lei Geral de Proteção de Dados, você pode pedir para ver, corrigir ou apagar os seus
        dados a qualquer momento, pela <Link href="/agro/contato">página de contato</Link>.
      </p>

      <p>Última atualização: dezembro de 2026.</p>
    </div>
  );
}
