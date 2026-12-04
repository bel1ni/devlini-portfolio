import type { Metadata } from "next";
import { Campo, Formulario } from "@/components/formulario";
import { adPlans } from "@/content/site";
import { comprarAnuncio, pedirAnuncio } from "@/lib/acoes";
import { anunciosLigados } from "@/lib/anuncios";
import { lerIdioma, metadados } from "@/lib/pagina";

type Props = { params: Promise<{ locale: string }> };

const TEXTOS = {
  pt: {
    titulo: "Anuncie no site",
    texto: "Seu produto na página inicial, para quem desenvolve, contrata e cria.",
    plano: "Escolha o tempo",
    vantagens: {
      week: "Bom para testar",
      month: "Uma troca de arte no período",
      quarter: "Uma troca de arte por mês",
    } as Record<string, string>,
    pagar: "Ir para o pagamento",
    nome: "Seu nome ou empresa",
    contato: "E-mail ou WhatsApp",
    url: "Link do que você quer anunciar",
    mensagem: "Mensagem",
    enviar: "Enviar pedido",
    sucesso: "Pedido enviado. A Mariane entra em contato para combinar o pagamento.",
    partes: [
      ["Como funciona", [
        "Você escolhe o tempo e envia o pedido",
        "Combinamos o pagamento e você envia a arte",
        "O anúncio entra no ar em até 24 horas depois da aprovação",
        "No fim do prazo, ele sai sozinho",
      ]],
      ["O que enviar", [
        "Imagem quadrada, PNG ou JPG, com até 500 KB",
        "Título com até 40 letras",
        "Descrição com até 90 letras",
        "Link de destino",
      ]],
      ["O que não aceito", [
        "Apostas, cassino e jogos de azar",
        "Conteúdo adulto ou enganoso",
        "Promessa de dinheiro rápido",
        "Se eu recusar, você recebe todo o valor de volta",
      ]],
    ] as [string, string[]][],
  },
  en: {
    titulo: "Advertise on this site",
    texto: "Your product on the home page, in front of people who build, hire and create.",
    plano: "Choose how long",
    vantagens: {
      week: "Good for a test",
      month: "One artwork change during the period",
      quarter: "One artwork change each month",
    } as Record<string, string>,
    pagar: "Go to payment",
    nome: "Your name or company",
    contato: "Email or WhatsApp",
    url: "Link to what you want to advertise",
    mensagem: "Message",
    enviar: "Send request",
    sucesso: "Request sent. Mariane will get in touch to arrange the payment.",
    partes: [
      ["How it works", [
        "You choose how long and send the request",
        "We arrange the payment and you send the artwork",
        "The ad goes live within 24 hours of approval",
        "When the time is up, it comes down by itself",
      ]],
      ["What to send", [
        "Square image, PNG or JPG, up to 500 KB",
        "Title of up to 40 characters",
        "Description of up to 90 characters",
        "Destination link",
      ]],
      ["What I don't accept", [
        "Betting, casinos and gambling",
        "Adult or misleading content",
        "Promises of quick money",
        "If I decline your ad, you get a full refund",
      ]],
    ] as [string, string[]][],
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  return metadados(idioma, "/anuncie", TEXTOS[idioma].titulo, TEXTOS[idioma].texto);
}

export default async function Anuncie({ params }: Props) {
  const idioma = await lerIdioma(params);
  const t = TEXTOS[idioma];

  const planos = (
    <fieldset>
      <legend className="mb-3 text-[22px] font-bold">{t.plano}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {adPlans.map((p, i) => (
          <label
            key={p.id}
            className="cursor-pointer rounded-[22px] bg-(--gelo) p-5 transition-colors has-checked:bg-(--tinta) has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--aco)"
          >
            <input type="radio" name="plano" value={p.id} defaultChecked={i === 1} className="sr-only" />
            <b className="block">{p.duration[idioma]}</b>
            <span className="my-1 block text-3xl font-bold">R$ {p.price}</span>
            <span className="text-base">{t.vantagens[p.id]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="pag">
      <h1>{t.titulo}</h1>
      <p className="lead">{t.texto}</p>

      <section>
        {process.env.STRIPE_SECRET_KEY && anunciosLigados ? (
          <form action={comprarAnuncio} className="grid gap-5">
            {planos}
            <button className="bt justify-self-start">{t.pagar}</button>
          </form>
        ) : (
          <Formulario acao={pedirAnuncio} idioma={idioma} botao={t.enviar} sucesso={t.sucesso}>
            {planos}
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo nome={t.nome}>
                <input name="nome" required maxLength={120} autoComplete="name" className="campo" />
              </Campo>
              <Campo nome={t.contato}>
                <input name="contato" required maxLength={200} className="campo" />
              </Campo>
            </div>
            <Campo nome={t.url}>
              <input name="url" type="url" maxLength={500} placeholder="https://" className="campo" />
            </Campo>
            <Campo nome={t.mensagem}>
              <textarea name="mensagem" rows={3} maxLength={2000} className="campo py-2.5" />
            </Campo>
          </Formulario>
        )}
      </section>

      {t.partes.map(([titulo, itens]) => (
        <section key={titulo} className="par">
          <h2>{titulo}</h2>
          <ul className="linhas">
            {itens.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
