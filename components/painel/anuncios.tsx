"use client";

import { useState } from "react";
import { adPlans } from "@/content/site";
import { decidirAnuncio, publicarAnuncio, verAnuncios } from "@/lib/acoes";
import type { Anuncio } from "@/lib/anuncios";
import { formatarData } from "@/lib/datas";
import { lerPedidos, login } from "@/lib/painel";
import { Carregar } from "./carregar";
import { Recados } from "./recados";

export function Anuncios() {
  return (
    <div className="pagina-painel">
      <h1>Anúncios</h1>
      <h2>Pedidos</h2>
      <Carregar ler={lerPedidos}>
        {(pedidos) => <Recados tabela="ad_requests" inicial={pedidos} nada="Nenhum pedido ainda." />}
      </Carregar>
      <Carregar ler={async () => verAnuncios(await login())}>{(lista) => <Lista inicial={lista} />}</Carregar>
    </div>
  );
}

const noAr = (a: Anuncio) => a.status === "ativo" && new Date(a.ends_at ?? 0) > new Date();

function Lista({ inicial }: { inicial: Anuncio[] }) {
  const [lista, setLista] = useState(inicial);
  const [aviso, setAviso] = useState("");

  async function fazer(acao: (codigo: string) => Promise<boolean>, recusa: string) {
    setAviso("Um momento...");
    try {
      const codigo = await login();
      const deu = await acao(codigo);
      setLista(await verAnuncios(codigo));
      setAviso(deu ? "Feito" : recusa);
      return deu;
    } catch {
      setAviso("Não foi possível agora. Atualize a página e tente de novo.");
      return false;
    }
  }

  const cartao = (a: Anuncio) => (
    <li key={a.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {a.image_url && <img src={a.image_url} alt="" />}
      <div>
        <b>{a.title}</b>
        <small>
          {[a.email, noAr(a) && `até ${formatarData(a.ends_at ?? "")}`].filter(Boolean).join(", ")}
        </small>
        <p>{a.description}</p>
        <a href={a.url ?? ""} target="_blank" rel="noopener noreferrer">
          {a.url}
        </a>
      </div>
      <span className="decidir">
        {!noAr(a) && (
          <button
            type="button"
            className="forte"
            onClick={() =>
              fazer((codigo) => decidirAnuncio(codigo, a.id, true), "Os três espaços estão ocupados.")
            }
          >
            Aprovar
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            confirm(noAr(a) ? "Tirar este anúncio do site?" : "Recusar este anúncio?") &&
            fazer((codigo) => decidirAnuncio(codigo, a.id, false), "Este anúncio já tinha saído.")
          }
        >
          {noAr(a) ? "Tirar do site" : "Recusar"}
        </button>
      </span>
    </li>
  );

  const esperando = lista.filter((a) => a.status === "em_revisao");
  const publicados = lista.filter(noAr);

  return (
    <>
      <p role="status">{aviso}</p>
      {esperando.length > 0 && (
        <>
          <h2>Esperando aprovação</h2>
          <ul className="recados">{esperando.map(cartao)}</ul>
        </>
      )}
      <h2>No site, {publicados.length} de 3</h2>
      {publicados.length > 0 ? <ul className="recados">{publicados.map(cartao)}</ul> : <p>Nenhum anúncio no ar.</p>}

      <details className="parte">
        <summary>Publicar um anúncio combinado direto com a pessoa</summary>
        <form
          className="novo-anuncio"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const deu = await fazer(
              (codigo) => publicarAnuncio(codigo, new FormData(form)),
              "Não entrou no ar. Confira os campos e a imagem, e se há espaço livre.",
            );
            if (deu) form.reset();
          }}
        >
          <label>
            Título
            <input name="titulo" required maxLength={40} />
          </label>
          <label>
            Descrição
            <input name="descricao" required maxLength={90} />
          </label>
          <label>
            Link
            <input name="url" type="url" required placeholder="https://" />
          </label>
          <label>
            E-mail da pessoa
            <input name="email" type="email" />
          </label>
          <label>
            Tempo
            <select name="plano">
              {adPlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.duration.pt}
                </option>
              ))}
            </select>
          </label>
          <label>
            Imagem quadrada, até 500 KB
            <input name="imagem" type="file" accept="image/png,image/jpeg" />
          </label>
          <button className="forte">Publicar</button>
        </form>
      </details>
    </>
  );
}
