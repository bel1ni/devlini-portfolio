"use client";

import { useState } from "react";

const FALHA = "Não foi possível concluir a inscrição. Tente novamente.";

export default function NewsletterForm() {
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string }>();

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setEnviando(true);
    try {
      const resposta = await fetch("/api/agro/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: new FormData(form).get("email") }),
      });
      const dados = await resposta.json();
      setAviso(
        resposta.ok
          ? { ok: true, texto: "Inscrição feita. O briefing chega todo dia de manhã." }
          : { ok: false, texto: dados.error ?? FALHA },
      );
      if (resposta.ok) form.reset();
    } catch {
      setAviso({ ok: false, texto: FALHA });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="cartao p-5">
      <h2 className="titulo-secao">Briefing diário por e-mail</h2>
      <p className="texto-suave mt-1 text-sm leading-6">
        As notícias mais importantes do agro, resumidas por IA.
      </p>
      <form onSubmit={enviar} className="mt-4 flex gap-2">
        <input name="email" type="email" required placeholder="seu@email.com" aria-label="Seu e-mail" className="campo" />
        <button type="submit" disabled={enviando} className="botao shrink-0">
          {enviando ? "Enviando..." : "Assinar"}
        </button>
      </form>
      <p
        role="status"
        className={`text-sm ${aviso ? "mt-3" : ""} ${
          aviso?.ok ? "text-emerald-800 dark:text-emerald-400" : "text-red-700 dark:text-red-400"
        }`}
      >
        {aviso?.texto}
      </p>
    </section>
  );
}
