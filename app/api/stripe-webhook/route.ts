import Stripe from "stripe";
import { SITE_URL } from "@/content/site";
import { avisar, avisarDona, registrarPagamento } from "@/lib/anuncios";
import { escapar } from "@/lib/texto";

/** A Stripe avisa aqui quando um anúncio foi pago. */
export async function POST(request: Request) {
  const chave = process.env.STRIPE_SECRET_KEY;
  const segredo = process.env.STRIPE_WEBHOOK_SECRET;
  if (!chave || !segredo) return new Response("Pagamento desligado", { status: 503 });

  let evento: Stripe.Event;
  try {
    evento = new Stripe(chave).webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      segredo,
    );
  } catch {
    return new Response("Assinatura inválida", { status: 400 });
  }

  if (evento.type === "checkout.session.completed" && evento.data.object.payment_status === "paid") {
    const anuncio = await registrarPagamento(evento.data.object);
    if (anuncio) {
      const link = `${SITE_URL}/anuncie/arte?token=${anuncio.token}`;
      await avisar(
        anuncio.email,
        "Pagamento confirmado: envie a arte do seu anúncio",
        `<p>Envie a arte neste link: <a href="${link}">${link}</a></p><p>Depois da aprovação, em até 24 horas, o anúncio entra no ar.</p>`,
      );
      await avisarDona("Anúncio vendido, aguardando a arte", `<p>Compra de ${escapar(anuncio.email)}.</p>`);
    }
  }
  return Response.json({ received: true });
}
