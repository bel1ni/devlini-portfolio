"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { adPlans, SITE_URL } from "@/content/site";
import {
  anunciosLigados,
  anuncioPorToken,
  avisar,
  avisarDona,
  colocarNoAr,
  criarAnuncio,
  guardarArte,
  listarAnuncios,
  tirarDoAr,
} from "@/lib/anuncios";
import { formatarData } from "@/lib/datas";
import { exigirDona } from "@/lib/dona";
import { supabase } from "@/lib/supabase/client";
import { escapar } from "@/lib/texto";

/** Resposta dos formulários públicos. A mensagem é escolhida pela tela, no idioma da pessoa. */
export type Envio = "parado" | "enviado" | "incompleto" | "imagem" | "erro";

const campo = (form: FormData, nome: string, limite: number) =>
  String(form.get(nome) ?? "").trim().slice(0, limite);

// Campo escondido que só robô preenche.
const robo = (form: FormData) => Boolean(form.get("site"));

export async function comentar(slug: string, _antes: Envio, form: FormData): Promise<Envio> {
  if (robo(form)) return "enviado";
  const author_name = campo(form, "nome", 60);
  const body = campo(form, "texto", 2000);
  if (!author_name || !body) return "incompleto";

  const { error } = await supabase.from("post_comments").insert({ post_slug: slug, author_name, body });
  if (error) return "erro";
  revalidatePath("/(hub)/[locale]/blog/[slug]", "page");
  await avisarDona(
    `Comentário novo de ${author_name}`,
    `<p>${escapar(body)}</p><p><a href="${SITE_URL}/blog/${encodeURIComponent(slug)}">Ver no blog</a></p>`,
  );
  return "enviado";
}

export async function pedirAnuncio(_antes: Envio, form: FormData): Promise<Envio> {
  if (robo(form)) return "enviado";
  const pedido = {
    plan: campo(form, "plano", 20) || null,
    name: campo(form, "nome", 120),
    contact: campo(form, "contato", 200),
    ad_url: campo(form, "url", 500) || null,
    message: campo(form, "mensagem", 2000) || null,
  };
  if (!pedido.name || !pedido.contact) return "incompleto";

  const { error } = await supabase.from("ad_requests").insert(pedido);
  if (error) return "erro";
  await avisarDona(
    `Pedido de anúncio de ${pedido.name}`,
    `<p>Contato: ${escapar(pedido.contact)}</p><p><a href="${SITE_URL}/painel/anuncios">Ver no painel</a></p>`,
  );
  return "enviado";
}

/** Leva ao pagamento do plano escolhido. */
export async function comprarAnuncio(form: FormData) {
  const chave = process.env.STRIPE_SECRET_KEY;
  const escolhido = adPlans.find((p) => p.id === form.get("plano"));
  if (!chave || !anunciosLigados || !escolhido) redirect("/anuncie");

  const compra = await new Stripe(chave).checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "brl",
          unit_amount: escolhido.price * 100,
          product_data: { name: `Anúncio em devlini.com, ${escolhido.duration.pt}` },
        },
      },
    ],
    metadata: { plan: escolhido.id, duration_days: String(escolhido.days) },
    success_url: `${SITE_URL}/anuncie/obrigado?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE_URL}/anuncie`,
  });
  redirect(compra.url ?? "/anuncie");
}

/** Textos e imagem do anúncio. A imagem fica guardada junto, no próprio registro. */
async function lerArte(form: FormData) {
  const arte = {
    title: campo(form, "titulo", 40),
    description: campo(form, "descricao", 90),
    url: campo(form, "url", 500),
    image_url: null as string | null,
  };
  if (!arte.title || !arte.description || !/^https?:\/\/.+/.test(arte.url)) return "incompleto";

  const imagem = form.get("imagem");
  if (imagem instanceof File && imagem.size > 0) {
    if (!["image/png", "image/jpeg"].includes(imagem.type) || imagem.size > 512_000) return "imagem";
    const dados = Buffer.from(await imagem.arrayBuffer()).toString("base64");
    arte.image_url = `data:${imagem.type};base64,${dados}`;
  }
  return arte;
}

export async function enviarArte(token: string, _antes: Envio, form: FormData): Promise<Envio> {
  const anuncio = await anuncioPorToken(token);
  if (!anuncio) return "erro";
  const arte = await lerArte(form);
  if (typeof arte === "string") return arte;
  if (!(await guardarArte(token, arte))) return "erro";
  await avisarDona(
    `Anúncio aguardando aprovação: ${arte.title}`,
    `<p>Enviado por ${escapar(anuncio.email)}.</p><p><a href="${SITE_URL}/painel/anuncios">Ver no painel</a></p>`,
  );
  return "enviado";
}

// Daqui para baixo, só o painel chama, e cada ação confere o login da Mariane.

/** Faz o site inteiro mostrar na hora o que acabou de ser salvo. */
export async function atualizarSite(login: string) {
  await exigirDona(login);
  revalidatePath("/", "layout");
}

export async function verAnuncios(login: string) {
  await exigirDona(login);
  return listarAnuncios();
}

export async function decidirAnuncio(login: string, id: number, aprovar: boolean) {
  await exigirDona(login);
  const anuncio = aprovar ? await colocarNoAr(id) : await tirarDoAr(id);
  if (!anuncio) return false;

  const titulo = escapar(anuncio.title ?? "");
  if (anuncio.status === "ativo") {
    const fim = formatarData(anuncio.ends_at ?? "");
    await avisar(
      anuncio.email,
      "Seu anúncio está no ar em devlini.com",
      `<p>"${titulo}" foi aprovado e fica em <a href="${SITE_URL}">${SITE_URL}</a> até ${fim}.</p>`,
    );
  } else if (anuncio.status === "rejeitado") {
    await avisar(
      anuncio.email,
      "Seu anúncio não foi aprovado",
      `<p>"${titulo}" não segue a política de conteúdo de devlini.com. O valor pago será devolvido.</p>`,
    );
  }
  revalidatePath("/(hub)/[locale]", "page");
  return true;
}

export async function publicarAnuncio(login: string, form: FormData) {
  await exigirDona(login);
  const arte = await lerArte(form);
  if (typeof arte === "string") return false;
  const anuncio = await criarAnuncio({ ...arte, email: campo(form, "email", 200) }, campo(form, "plano", 20));
  revalidatePath("/(hub)/[locale]", "page");
  return Boolean(anuncio);
}
