"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { diaEmBrasilia } from "@/lib/datas";
import { enviarImagem } from "@/lib/painel";
import { SITUACAO } from "@/lib/projetos";
import { vazio } from "@/lib/textos";
import { CAMPOS, LONGOS } from "./campos";
import { TextoLongo } from "./texto-longo";

type Dados = Record<string, unknown>;
type Props<T> = { valor: T; mudar: (novo: T) => void };

/** Formulário montado a partir da estrutura dos dados. O modelo mostra como é um item novo. */
export function Formulario({ valor, modelo, mudar, topo }: Props<Dados> & { modelo: Dados; topo?: boolean }) {
  return Object.keys(modelo)
    .filter((chave) => CAMPOS[chave])
    .map((chave) => {
      const props = {
        chave,
        valor: valor[chave],
        modelo: modelo[chave],
        mudar: (novo: unknown) => mudar({ ...valor, [chave]: novo }),
      };
      // No primeiro nível, cada parte da página abre e fecha.
      return topo && typeof modelo[chave] === "object" ? (
        <details key={chave} className="parte" open={chave === "tech" || chave === "tags"}>
          <summary>{CAMPOS[chave].nome}</summary>
          <Campo {...props} semNome />
        </details>
      ) : (
        <Campo key={chave} {...props} />
      );
    });
}

function Campo({
  chave,
  valor,
  modelo,
  mudar,
  semNome,
}: Props<unknown> & { chave: string; modelo: unknown; semNome?: boolean }) {
  const id = useId();
  const { nome, ajuda } = CAMPOS[chave];

  if (typeof modelo === "boolean") {
    return (
      <label className="marca-campo">
        <input type="checkbox" checked={Boolean(valor)} onChange={(e) => mudar(e.target.checked)} />
        {nome}
      </label>
    );
  }

  if (modelo && typeof modelo === "object") {
    return (
      <fieldset>
        {!semNome && <legend>{nome}</legend>}
        {ajuda && <p className="ajuda">{ajuda}</p>}
        {Array.isArray(modelo) ? (
          <Lista valor={valor as unknown[]} modelo={modelo[0] ?? ""} mudar={mudar} />
        ) : (
          <Formulario valor={valor as Dados} modelo={modelo as Dados} mudar={mudar} />
        )}
      </fieldset>
    );
  }

  const texto = String(valor ?? "");
  return (
    <div className="campo-painel">
      <label htmlFor={id}>{nome}</label>
      {chave === "cover_url" ? (
        <Imagem id={id} valor={texto} mudar={mudar} />
      ) : chave === "status" ? (
        <select id={id} value={texto} onChange={(e) => mudar(e.target.value)}>
          {Object.entries(SITUACAO).map(([situacao, { pt }]) => (
            <option key={situacao} value={situacao}>
              {pt}
            </option>
          ))}
        </select>
      ) : chave === "published_at" ? (
        <input
          id={id}
          type="date"
          required
          value={diaEmBrasilia(texto)}
          onChange={(e) => e.target.value && mudar(`${e.target.value}T12:00:00-03:00`)}
        />
      ) : LONGOS.includes(chave) ? (
        <TextoLongo id={id} valor={texto} mudar={mudar} />
      ) : (
        <Linha id={id} valor={texto} mudar={mudar} />
      )}
      {ajuda && <p className="ajuda">{ajuda}</p>}
    </div>
  );
}

/** Texto que cresce conforme a pessoa escreve. */
function Linha({ valor, mudar, ...resto }: Props<string> & { id?: string; "aria-label"?: string }) {
  return <textarea rows={1} value={valor} onChange={(e) => mudar(e.target.value.replace(/\n/g, " "))} {...resto} />;
}

/** Lista em que dá para criar, apagar e trocar a ordem. */
function Lista({ valor, modelo, mudar }: Props<unknown[]> & { modelo: unknown }) {
  // Cada item tem um número próprio, para continuar aberto ou fechado quando muda de lugar.
  const [numeros, setNumeros] = useState(() => valor.map((_, i) => i));
  const [aberto, setAberto] = useState(-1);
  const chaves = numeros.length === valor.length ? numeros : valor.map((_, i) => i);

  function refazer(ordem: number[], itens = valor, ids = chaves) {
    setNumeros(ordem.map((i) => ids[i]));
    mudar(ordem.map((i) => itens[i]));
  }
  const ordem = valor.map((_, i) => i);
  const trocar = (a: number, b: number) =>
    refazer(ordem.map((i) => (i === a ? b : i === b ? a : i)));

  return (
    <>
      <ul className="lista-painel">
        {valor.map((item, i) => {
          const botoes = (
            <span className="botoes">
              <button type="button" aria-label="Subir" title="Subir" disabled={i === 0} onClick={() => trocar(i, i - 1)}>
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                aria-label="Descer"
                title="Descer"
                disabled={i === valor.length - 1}
                onClick={() => trocar(i, i + 1)}
              >
                <ArrowDown size={17} />
              </button>
              <button
                type="button"
                aria-label="Apagar"
                title="Apagar"
                onClick={() => {
                  const cheio = JSON.stringify(item) !== JSON.stringify(vazio(modelo));
                  if (!cheio || confirm("Apagar este item?")) refazer(ordem.filter((x) => x !== i));
                }}
              >
                <Trash2 size={17} />
              </button>
            </span>
          );
          const mudarItem = (novo: unknown) => mudar(valor.map((x, n) => (n === i ? novo : x)));

          return (
            <li key={chaves[i]}>
              {typeof item === "object" && item ? (
                <details open={chaves[i] === aberto || undefined}>
                  <summary>
                    <b>{resumo(item) || "Sem nome"}</b>
                    {botoes}
                  </summary>
                  <Formulario valor={item as Dados} modelo={modelo as Dados} mudar={mudarItem} />
                </details>
              ) : (
                <>
                  <Linha valor={String(item)} mudar={mudarItem} aria-label={`Item ${i + 1}`} />
                  {botoes}
                </>
              )}
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className="mais"
        onClick={() => {
          const id = Math.max(-1, ...chaves) + 1;
          setAberto(id);
          refazer([...ordem, valor.length], [...valor, vazio(modelo)], [...chaves, id]);
        }}
      >
        <Plus size={18} /> Adicionar
      </button>
    </>
  );
}

/** Primeiro texto do item, que serve de título na lista. */
const resumo = (item: object) =>
  String(Object.entries(item).find(([chave, v]) => CAMPOS[chave] && typeof v === "string" && v)?.[1] ?? "");

function Imagem({ valor, mudar, id }: Props<string> & { id: string }) {
  const [aviso, setAviso] = useState("");
  return (
    <div className="imagem-painel">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {valor && <img src={valor} alt="Capa atual" />}
      <input
        id={id}
        type="file"
        accept="image/*"
        onChange={async (e) => {
          const arquivo = e.target.files?.[0];
          if (!arquivo) return;
          setAviso("Enviando a imagem...");
          try {
            mudar(await enviarImagem(arquivo));
            setAviso("");
          } catch (erro) {
            setAviso((erro as Error).message);
          }
        }}
      />
      {valor && (
        <button type="button" className="mais" onClick={() => mudar("")}>
          Tirar imagem
        </button>
      )}
      {aviso && <p role="status">{aviso}</p>}
    </div>
  );
}
