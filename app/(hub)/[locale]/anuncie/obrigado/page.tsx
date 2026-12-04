import Stripe from "stripe";
import { Link } from "@/i18n/navigation";
import { registrarPagamento } from "@/lib/anuncios";
import { lerIdioma } from "@/lib/pagina";

export const metadata = { title: "Anúncio | Mariane Belini", robots: { index: false } };

const TEXTOS = {
  pt: {
    pago: ["Pagamento confirmado", "Agora envie a arte do anúncio. O link também chega no seu e-mail."],
    outro: ["Obrigada!", "Se você concluiu o pagamento, o link para enviar a arte chega no seu e-mail."],
    botao: "Enviar a arte",
  },
  en: {
    pago: ["Payment confirmed", "Now send the ad artwork. The link also arrives in your email."],
    outro: ["Thank you!", "If you completed the payment, the link to send the artwork arrives in your email."],
    botao: "Send the artwork",
  },
};

/** Confere na Stripe se a compra foi paga e devolve o código para enviar a arte. */
async function tokenDaCompra(id: string | undefined) {
  const chave = process.env.STRIPE_SECRET_KEY;
  if (!chave || !id) return null;
  try {
    const compra = await new Stripe(chave).checkout.sessions.retrieve(id);
    return compra.payment_status === "paid" ? ((await registrarPagamento(compra))?.token ?? null) : null;
  } catch {
    return null;
  }
}

export default async function Obrigado({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string }>;
}) {
  const idioma = await lerIdioma(params);
  const t = TEXTOS[idioma];
  const token = await tokenDaCompra((await searchParams).session_id);
  const [titulo, texto] = token ? t.pago : t.outro;

  return (
    <div className="pag estreita">
      <h1>{titulo}</h1>
      <p className="lead">{texto}</p>
      {token && (
        <p className="acoes">
          <Link className="bt" href={{ pathname: "/anuncie/arte", query: { token } }}>
            {t.botao}
          </Link>
        </p>
      )}
    </div>
  );
}
