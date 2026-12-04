"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import { formatarData } from "@/lib/datas";
import {
  apagar,
  ITENS,
  lerItem,
  lerItens,
  lerTextos,
  salvarItem,
  salvarOrdem,
  salvarTextos,
  type AreaDeItens,
  type Item,
} from "@/lib/painel";
import { TEXTOS, type AreaDeTexto } from "@/lib/textos";
import { Carregar } from "./carregar";
import { Editor } from "./editor";

type Dados = Record<string, unknown>;

/** Editar os textos de uma página: início, currículo ou sobre. */
export function AreaDeTextos({ area, titulo }: { area: AreaDeTexto; titulo: string }) {
  return (
    <Carregar ler={() => lerTextos(area)}>
      {(dados) => (
        <Editor
          area={area}
          chave={`painel:${area}`}
          titulo={titulo}
          inicial={dados as Dados}
          modelo={TEXTOS[area]}
          pagina={area === "inicio" ? "/" : `/${area}`}
          salvar={(novos) => salvarTextos(area, novos)}
        />
      )}
    </Carregar>
  );
}

/** Editar um projeto ou um post. */
export function AreaDoItem({ area, slug }: { area: AreaDeItens; slug: string }) {
  const router = useRouter();
  const { nome, novo, modelo, tabela } = ITENS[area];
  const [endereco, setEndereco] = useState(slug);
  const [id, setId] = useState<string>();

  return (
    <Carregar
      ler={async () => {
        const item = await lerItem(area, slug);
        setId(item.id);
        return item;
      }}
    >
      {(item) => (
        <Editor
          area={area}
          chave={`painel:${area}:${item.id ?? "novo"}`}
          titulo={String((item as Dados)[nome] || novo)}
          inicial={item as Dados}
          modelo={modelo as Dados}
          pagina={`/${area}/${endereco}`}
          salvar={async (dados) => {
            const salvo = await salvarItem(area, dados as Item);
            setId(salvo.id);
            setEndereco(salvo.slug);
            history.replaceState(null, "", `/painel/${area}/${salvo.slug}`);
            return salvo;
          }}
          apagar={
            id
              ? async () => {
                  await apagar(tabela, id);
                  router.push(`/painel/${area}`);
                }
              : undefined
          }
        />
      )}
    </Carregar>
  );
}

/** Lista de projetos ou de posts. */
export function AreaDaLista({ area, titulo }: { area: AreaDeItens; titulo: string }) {
  return (
    <div className="pagina-painel">
      <header>
        <h1>{titulo}</h1>
        <a className="forte" href={`/painel/${area}/novo`}>
          {ITENS[area].novo}
        </a>
      </header>
      <Carregar ler={() => lerItens(area)}>{(itens) => <Itens area={area} inicial={itens} />}</Carregar>
    </div>
  );
}

function Itens({ area, inicial }: { area: AreaDeItens; inicial: Item[] }) {
  const [itens, setItens] = useState(inicial);
  const [aviso, setAviso] = useState("");

  async function trocar(a: number, b: number) {
    const nova = itens.map((item, i) => itens[i === a ? b : i === b ? a : i] ?? item);
    setItens(nova);
    setAviso("Salvando a ordem...");
    try {
      await salvarOrdem(nova);
      setAviso("Ordem salva");
    } catch (erro) {
      setItens(itens);
      setAviso((erro as Error).message);
    }
  }

  if (itens.length === 0) return <p className="vazio-painel">Nada aqui ainda.</p>;
  return (
    <>
      <ul className="cartoes">
        {itens.map((item, i) => {
          const dados = item as Dados;
          return (
            <li key={item.id}>
              <a href={`/painel/${area}/${item.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {item.cover_url && <img src={item.cover_url} alt="" />}
                <span>
                  <b>{String(dados[ITENS[area].nome])}</b>
                  {item.published ? "No site" : "Rascunho"}
                  {area === "blog" && `, ${formatarData(String(dados.published_at))}`}
                </span>
              </a>
              {area === "projetos" && (
                <span className="botoes">
                  <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => trocar(i, i - 1)}>
                    <ArrowUp size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Descer"
                    disabled={i === itens.length - 1}
                    onClick={() => trocar(i, i + 1)}
                  >
                    <ArrowDown size={18} />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p role="status">{aviso}</p>
    </>
  );
}
