import { Campo, Formulario } from "@/components/formulario";
import { enviarArte } from "@/lib/acoes";
import { anuncioPorToken } from "@/lib/anuncios";
import { lerIdioma } from "@/lib/pagina";

export const metadata = { title: "Anúncio | Mariane Belini", robots: { index: false } };

const TEXTOS = {
  pt: {
    titulo: "Arte do seu anúncio",
    texto: "Depois da aprovação, em até 24 horas, o anúncio entra no ar.",
    nome: "Título, com até 40 letras",
    descricao: "Descrição, com até 90 letras",
    url: "Link de destino",
    imagem: "Imagem quadrada, PNG ou JPG, com até 500 KB",
    enviar: "Enviar para aprovação",
    sucesso: "Arte recebida. Você recebe um e-mail quando o anúncio for aprovado.",
    invalido: "Este link não vale mais",
    ajuda: "Use o link do e-mail de confirmação do pagamento.",
  },
  en: {
    titulo: "Your ad artwork",
    texto: "After approval, within 24 hours, the ad goes live.",
    nome: "Title, up to 40 characters",
    descricao: "Description, up to 90 characters",
    url: "Destination link",
    imagem: "Square image, PNG or JPG, up to 500 KB",
    enviar: "Send for approval",
    sucesso: "Artwork received. You will get an email when the ad is approved.",
    invalido: "This link is no longer valid",
    ajuda: "Use the link from your payment confirmation email.",
  },
};

export default async function Arte({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const idioma = await lerIdioma(params);
  const t = TEXTOS[idioma];
  const anuncio = await anuncioPorToken(String((await searchParams).token ?? ""));

  return (
    <div className="pag estreita">
      <h1>{anuncio ? t.titulo : t.invalido}</h1>
      <p className="lead">{anuncio ? t.texto : t.ajuda}</p>
      {anuncio && (
        <section>
          <Formulario acao={enviarArte.bind(null, anuncio.token)} idioma={idioma} botao={t.enviar} sucesso={t.sucesso}>
            <Campo nome={t.nome}>
              <input name="titulo" required maxLength={40} className="campo" />
            </Campo>
            <Campo nome={t.descricao}>
              <input name="descricao" required maxLength={90} className="campo" />
            </Campo>
            <Campo nome={t.url}>
              <input name="url" type="url" required maxLength={500} placeholder="https://" className="campo" />
            </Campo>
            <Campo nome={t.imagem}>
              <input name="imagem" type="file" accept="image/png,image/jpeg" required className="min-h-11 font-normal" />
            </Campo>
          </Formulario>
        </section>
      )}
    </div>
  );
}
