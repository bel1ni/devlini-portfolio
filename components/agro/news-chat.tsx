"use client";

import { useState } from "react";

type Mensagem = { role: "user" | "assistant"; content: string };

const SUGESTOES = [
  "Resuma essa notícia em uma frase.",
  "Por que isso importa para o produtor?",
  "Quem é afetado?",
];
const FALHA = "O assistente está indisponível no momento. Tente de novo em instantes.";

export default function NewsChat({ newsId }: { newsId: string }) {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [erro, setErro] = useState("");

  async function perguntar(pergunta: string) {
    const content = pergunta.trim();
    if (!content || pensando) return;

    const conversa: Mensagem[] = [...mensagens, { role: "user", content }];
    setMensagens(conversa);
    setTexto("");
    setErro("");
    setPensando(true);

    try {
      const resposta = await fetch("/api/agro/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newsId, messages: conversa }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.error);
      setMensagens([...conversa, { role: "assistant", content: dados.reply }]);
    } catch (e) {
      // A pergunta volta para o campo, para a pessoa não ter que escrever de novo.
      setMensagens(mensagens);
      setTexto(content);
      setErro((e instanceof Error && !(e instanceof TypeError) && e.message) || FALHA);
    } finally {
      setPensando(false);
    }
  }

  return (
    <section className="cartao mt-10 p-6 sm:p-8">
      <h2 className="titulo-secao">Pergunte à IA sobre esta notícia</h2>

      {mensagens.length === 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGESTOES.map((s) => (
            <button key={s} type="button" onClick={() => perguntar(s)} className="botao-claro">
              {s}
            </button>
          ))}
        </div>
      )}

      <div role="log" className="flex flex-col gap-3">
        {mensagens.map((m, i) => (
          <p
            key={i}
            className={`max-w-[85%] whitespace-pre-line rounded-xl px-4 py-3 leading-6 first:mt-4 ${
              m.role === "user"
                ? "self-end bg-emerald-700 text-white"
                : "self-start bg-zinc-100 dark:bg-zinc-800"
            }`}
          >
            {m.content.replaceAll("**", "")}
          </p>
        ))}
        {pensando && <p className="texto-suave">Pensando...</p>}
      </div>

      {erro && (
        <p role="alert" className="mt-4 text-red-700 dark:text-red-400">
          {erro}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          perguntar(texto);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={texto}
          maxLength={500}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva sua dúvida"
          aria-label="Sua dúvida sobre a notícia"
          className="campo"
        />
        <button type="submit" disabled={pensando || !texto.trim()} className="botao shrink-0">
          Enviar
        </button>
      </form>
    </section>
  );
}
