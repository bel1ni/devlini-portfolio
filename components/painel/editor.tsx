"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { Formulario } from "./formulario";

type Dados = Record<string, unknown> & { en?: unknown; pt?: unknown };

/** O que a prévia recebe para desenhar a página. */
export type Mensagem = { area: string; idioma: Locale; dados: Dados };

type Props = {
  area: string;
  chave: string; // nome da cópia guardada neste navegador
  titulo: string;
  inicial: Dados;
  modelo: Dados;
  pagina: string; // endereço da página no site
  salvar: (dados: Dados) => Promise<object>;
  apagar?: () => Promise<void>;
};

/** Formulário de um lado e a página do outro, mudando enquanto a Mariane escreve. */
export function Editor({ area, chave, titulo, inicial, modelo, pagina, salvar, apagar }: Props) {
  const [dados, setDados] = useState(inicial);
  const [salvo, setSalvo] = useState(inicial);
  const [idioma, setIdioma] = useState<Locale>("pt");
  const [copia, setCopia] = useState<Dados | null>(null);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [vendo, setVendo] = useState(false); // no celular, a prévia ocupa o lugar do formulário
  const quadro = useRef<HTMLIFrameElement>(null);
  const mudou = JSON.stringify(dados) !== JSON.stringify(salvo);
  const item = "published" in dados; // projeto ou post, que pode ficar em rascunho

  // Os textos em inglês ficam em "en". Nas páginas, os em português ficam em "pt".
  const parte = idioma === "en" ? "en" : "pt" in modelo ? "pt" : null;
  const mudar = useCallback(
    (novo: Dados) => {
      setAviso("");
      setDados((antes) => (parte ? { ...antes, [parte]: novo } : novo));
    },
    [parte],
  );

  // Cópia de segurança: o que não foi salvo volta se a página fechar.
  useEffect(() => {
    const guardada = localStorage.getItem(chave);
    if (guardada && guardada !== JSON.stringify(inicial)) setCopia(JSON.parse(guardada));
  }, [chave, inicial]);

  useEffect(() => {
    if (mudou) localStorage.setItem(chave, JSON.stringify(dados));
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    if (mudou) window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [chave, dados, mudou]);

  const enviar = useCallback(
    async (mudancas: Dados = {}) => {
      setOcupado(true);
      setAviso("Salvando...");
      try {
        const novo = (await salvar({ ...dados, ...mudancas })) as Dados;
        setDados(novo);
        setSalvo(novo);
        setCopia(null);
        localStorage.removeItem(chave);
        setAviso(item && !novo.published ? "Rascunho salvo" : "Salvo, já está no site");
      } catch (erro) {
        setAviso((erro as Error).message);
      }
      setOcupado(false);
    },
    [chave, dados, item, salvar],
  );

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        enviar();
      }
    };
    document.addEventListener("keydown", atalho);
    return () => document.removeEventListener("keydown", atalho);
  }, [enviar]);

  // Manda o texto para a prévia. Quando a Mariane clica num texto dela, o campo dele abre.
  useEffect(() => {
    const mandar = () =>
      quadro.current?.contentWindow?.postMessage({ area, idioma, dados } satisfies Mensagem, location.origin);
    const ouvir = (e: MessageEvent) => {
      if (e.source !== quadro.current?.contentWindow) return;
      if (e.data === "pronta") mandar();
      else if (typeof e.data?.texto === "string") {
        setVendo(false);
        abrirCampo(e.data.texto);
      }
    };
    mandar();
    window.addEventListener("message", ouvir);
    return () => window.removeEventListener("message", ouvir);
  }, [area, dados, idioma]);

  return (
    <div className={vendo ? "editor vendo" : "editor"}>
      <header>
        <h1>{titulo}</h1>
        {"en" in modelo && (
          <div className="troca">
            {(["pt", "en"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={idioma === l} onClick={() => setIdioma(l)}>
                {l === "pt" ? "Português" : "Inglês"}
              </button>
            ))}
          </div>
        )}
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
      >
        {copia && (
          <div className="copia">
            <p>Há mudanças que não foram salvas da última vez.</p>
            <button
              type="button"
              onClick={() => {
                setDados(copia);
                setCopia(null);
              }}
            >
              Recuperar
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(chave);
                setCopia(null);
              }}
            >
              Descartar
            </button>
          </div>
        )}
        <Formulario
          key={idioma}
          topo
          valor={(parte ? dados[parte] : dados) as Dados}
          modelo={(parte ? modelo[parte] : modelo) as Dados}
          mudar={mudar}
        />
        {apagar && (
          <button
            type="button"
            className="apagar"
            disabled={ocupado}
            onClick={async () => {
              if (!confirm("Apagar para sempre? Não dá para desfazer.")) return;
              setOcupado(true);
              try {
                await apagar();
                localStorage.removeItem(chave);
              } catch (erro) {
                setAviso((erro as Error).message);
                setOcupado(false);
              }
            }}
          >
            Apagar para sempre
          </button>
        )}
      </form>

      <iframe ref={quadro} src="/painel/previa" title="Prévia da página" />

      <footer>
        <button type="button" className="so-celular" onClick={() => setVendo(!vendo)}>
          {vendo ? "Escrever" : "Ver prévia"}
        </button>
        <p role="status">{aviso || (mudou && "Mudanças não salvas")}</p>
        {item && !dados.published ? (
          <>
            <button type="button" disabled={ocupado || !mudou} onClick={() => enviar()}>
              Salvar rascunho
            </button>
            <button type="button" className="forte" disabled={ocupado} onClick={() => enviar({ published: true })}>
              Publicar
            </button>
          </>
        ) : (
          <>
            {item && (
              <button type="button" disabled={ocupado} onClick={() => enviar({ published: false })}>
                Tirar do site
              </button>
            )}
            <a href={(idioma === "en" ? "/en" : "") + pagina} target="_blank">
              Ver no site
            </a>
            <button type="button" className="forte" disabled={ocupado || !mudou} onClick={() => enviar()}>
              Salvar
            </button>
          </>
        )}
      </footer>
    </div>
  );
}

/** Abre as partes fechadas e leva ao campo que tem este texto. */
function abrirCampo(texto: string) {
  const campos = [...document.querySelectorAll<HTMLTextAreaElement>(".editor form textarea")];
  const campo = campos.find((c) => c.value.trim() === texto) ?? campos.find((c) => c.value.includes(texto));
  if (!campo) return;
  for (let pai = campo.parentElement; pai; pai = pai.parentElement) {
    if (pai instanceof HTMLDetailsElement) pai.open = true;
  }
  campo.focus({ preventScroll: true });
  campo.scrollIntoView({ block: "center", behavior: "smooth" });
}
