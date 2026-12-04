import { adPlans } from "@/content/site";
import { atualizarSite } from "@/lib/acoes";
import type { Comentario, Post } from "@/lib/blog";
import type { Projeto } from "@/lib/projetos";
import { supabase } from "@/lib/supabase/client";
import { getSession } from "@/lib/supabase/sessao";
import { completar, TEXTOS, type AreaDeTexto } from "@/lib/textos";
import { paraEndereco } from "@/lib/texto";

// Tudo o que o painel lê e grava. As regras do banco só deixam a Mariane gravar.

export type AreaDeItens = "projetos" | "blog";
export type Item = { id?: string; slug: string; published: boolean; cover_url: string };

/** Formulário em branco de cada tipo de item. */
const PROJETO: Omit<Projeto, "id" | "position"> = {
  name: "",
  slug: "",
  summary: "",
  cover_url: "",
  status: "building",
  tech: [],
  live_url: "",
  repo_url: "",
  problem: "",
  solution: "",
  role: "",
  result: "",
  published: false,
  en: { name: "", summary: "", problem: "", solution: "", role: "", result: "" },
};
const POST: Omit<Post, "id"> = {
  title: "",
  slug: "",
  excerpt: "",
  cover_url: "",
  body: "",
  tags: [],
  published_at: "",
  published: false,
};

export const ITENS = {
  projetos: { tabela: "projects", nome: "name", modelo: PROJETO, novo: "Novo projeto", ordem: "position", crescente: true },
  blog: { tabela: "posts", nome: "title", modelo: POST, novo: "Novo post", ordem: "published_at", crescente: false },
} as const;

/** Código do login, que o servidor confere antes de atender o painel. */
export async function login() {
  const sessao = await getSession();
  if (!sessao) throw new Error("Seu login venceu. Atualize a página e entre de novo.");
  return sessao.access_token;
}

type Resposta<T> = { data: T; error: { message: string; code?: string } | null };

async function conferir<T>(consulta: PromiseLike<Resposta<T>>): Promise<T> {
  const { data, error } = await consulta;
  if (error?.code === "23505") throw new Error("Já existe uma página com esse endereço.");
  if (error) throw new Error(`O banco não respondeu como esperado: ${error.message}`);
  return data;
}

/** Grava, confere se gravou mesmo e atualiza o site. */
async function gravar<T>(consulta: PromiseLike<Resposta<T[] | null>>): Promise<T> {
  const linhas = await conferir(consulta);
  // Quando a regra do banco recusa, a resposta vem vazia, sem erro.
  if (!linhas?.length) throw new Error("Nada foi gravado. Saia e entre de novo no painel.");
  await atualizarSite(await login());
  return linhas[0];
}

export async function lerTextos(area: AreaDeTexto) {
  const linhas = await conferir(supabase.from("site_textos").select("dados").eq("chave", area));
  return completar<object>(TEXTOS[area], linhas?.[0]?.dados);
}

export async function salvarTextos(area: AreaDeTexto, dados: object) {
  const updated_at = new Date().toISOString();
  await gravar(supabase.from("site_textos").upsert({ chave: area, dados, updated_at }).select("chave"));
  return dados;
}

const arrumar = (area: AreaDeItens, linha: object) =>
  ({ ...linha, ...completar<object>(ITENS[area].modelo, linha) }) as Item;

export async function lerItens(area: AreaDeItens) {
  const { tabela, ordem, crescente } = ITENS[area];
  const linhas = await conferir(supabase.from(tabela).select("*").order(ordem, { ascending: crescente }));
  return (linhas ?? []).map((linha) => arrumar(area, linha));
}

export async function lerItem(area: AreaDeItens, slug: string) {
  if (slug === "novo") return arrumar(area, { published_at: new Date().toISOString() });
  const linhas = await conferir(supabase.from(ITENS[area].tabela).select("*").eq("slug", slug));
  if (!linhas?.length) throw new Error("Este item não existe mais.");
  return arrumar(area, linhas[0]);
}

export async function salvarItem(area: AreaDeItens, item: Item) {
  const { tabela, nome, novo } = ITENS[area];
  const titulo = String((item as Record<string, unknown>)[nome] ?? "").trim();
  if (!titulo) throw new Error("Escreva o título antes de salvar.");
  const linha = {
    ...item,
    slug: paraEndereco(item.slug || titulo) || paraEndereco(novo),
    updated_at: new Date().toISOString(),
    ...(!item.id && area === "projetos" && { position: 999 }), // entra no fim da lista
  };
  return arrumar(area, await gravar<object>(supabase.from(tabela).upsert(linha).select()));
}

export const apagar = (tabela: string, id: string) =>
  gravar(supabase.from(tabela).delete().eq("id", id).select("id"));

/** Guarda a ordem da lista de projetos. */
export async function salvarOrdem(itens: Item[]) {
  for (const [position, { id }] of itens.entries()) {
    await conferir(supabase.from("projects").update({ position }).eq("id", id));
  }
  await atualizarSite(await login());
}

const LADO = 1600; // maior lado da imagem no site, em pixels

/** Diminui a imagem, para o site abrir rápido, guarda e devolve o endereço dela. */
export async function enviarImagem(arquivo: File) {
  if (!arquivo.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem.");
  let imagem: Blob = arquivo;
  if (!/gif|svg/.test(arquivo.type)) {
    const foto = await createImageBitmap(arquivo);
    const escala = Math.min(1, LADO / Math.max(foto.width, foto.height));
    const tela = document.createElement("canvas");
    tela.width = Math.round(foto.width * escala);
    tela.height = Math.round(foto.height * escala);
    tela.getContext("2d")?.drawImage(foto, 0, 0, tela.width, tela.height);
    imagem = (await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/webp", 0.85))) ?? arquivo;
  }
  if (imagem.size > 5 * 1024 * 1024) throw new Error("A imagem é grande demais. O limite é 5 MB.");

  const pasta = supabase.storage.from("project-images");
  const caminho = `${crypto.randomUUID()}.${imagem.type.split("/")[1].replace("svg+xml", "svg")}`;
  const { error } = await pasta.upload(caminho, imagem, { contentType: imagem.type });
  if (error) throw new Error(`A imagem não foi enviada: ${error.message}`);
  return pasta.getPublicUrl(caminho).data.publicUrl;
}

const ler = async <T>(tabela: string) =>
  ((await conferir(supabase.from(tabela).select("*").order("created_at", { ascending: false }).limit(50))) ??
    []) as T[];

export const lerComentarios = async () =>
  (await ler<Comentario>("post_comments")).map((c) => ({
    id: c.id,
    titulo: c.author_name,
    detalhe: "",
    texto: c.body,
    link: `${location.origin}/blog/${c.post_slug}`,
    data: c.created_at,
  }));

type Pedido = {
  id: string;
  plan: string | null;
  name: string;
  contact: string;
  ad_url: string | null;
  message: string | null;
  created_at: string;
};

export const lerPedidos = async () =>
  (await ler<Pedido>("ad_requests")).map((p) => ({
    id: p.id,
    titulo: p.name,
    detalhe: [p.contact, adPlans.find(({ id }) => id === p.plan)?.duration.pt].filter(Boolean).join(", "),
    texto: p.message,
    link: p.ad_url && /^https?:\/\//.test(p.ad_url) ? p.ad_url : null, // só abre endereço de site
    data: p.created_at,
  }));
