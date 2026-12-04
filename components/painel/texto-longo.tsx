"use client";

import { useRef, useState } from "react";
import { Bold, Code, Heading2, ImageIcon, Italic, Link2, List, Quote } from "lucide-react";
import { enviarImagem } from "@/lib/painel";

// Nome do botão, o que entra antes do texto marcado e o que entra depois.
const BOTOES = [
  ["Título", Heading2, "\n## ", ""],
  ["Negrito", Bold, "**", "**"],
  ["Itálico", Italic, "*", "*"],
  ["Lista", List, "\n- ", ""],
  ["Link", Link2, "[", "](https://)"],
  ["Citação", Quote, "\n> ", ""],
  ["Código", Code, "`", "`"],
] as const;

/** Caixa de texto com botões de formatação e de imagem. */
export function TextoLongo({ valor, mudar, id }: { valor: string; mudar: (v: string) => void; id: string }) {
  const caixa = useRef<HTMLTextAreaElement>(null);
  const [aviso, setAviso] = useState("");

  // execCommand escreve como se fosse digitado, e o Ctrl+Z continua funcionando.
  function inserir(antes: string, depois: string, meio?: string) {
    const c = caixa.current;
    if (!c) return;
    const { selectionStart: inicio, selectionEnd: fim } = c;
    const comeco = inicio === 0 || valor[inicio - 1] === "\n" ? antes.replace("\n", "") : antes;
    const texto = meio ?? valor.slice(inicio, fim);
    c.focus();
    document.execCommand("insertText", false, comeco + texto + depois);
    const cursor = inicio + comeco.length;
    c.setSelectionRange(cursor, cursor + texto.length);
  }

  async function imagem(arquivo: File | undefined) {
    if (!arquivo) return;
    setAviso("Enviando a imagem...");
    try {
      inserir("\n![", `](${await enviarImagem(arquivo)})\n`, "Descrição da imagem");
      setAviso("");
    } catch (erro) {
      setAviso((erro as Error).message);
    }
  }

  return (
    <div className="longo">
      <div className="formatar">
        {BOTOES.map(([nome, Icone, antes, depois]) => (
          <button key={nome} type="button" title={nome} aria-label={nome} onClick={() => inserir(antes, depois)}>
            <Icone size={18} />
          </button>
        ))}
        <label title="Imagem">
          <ImageIcon size={18} />
          <input
            type="file"
            accept="image/*"
            aria-label="Imagem"
            className="sr-only"
            onChange={(e) => {
              imagem(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <textarea
        ref={caixa}
        id={id}
        rows={6}
        value={valor}
        onChange={(e) => mudar(e.target.value)}
        onPaste={(e) => {
          const colada = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
          if (colada) {
            e.preventDefault();
            imagem(colada);
          }
        }}
      />
      {aviso && <p role="status">{aviso}</p>}
    </div>
  );
}
