"use client";

import { useActionState, type ReactNode } from "react";
import type { Envio } from "@/lib/acoes";
import type { Locale } from "@/i18n/routing";

type Aviso = Record<Exclude<Envio, "parado">, string>;

const AVISOS: Record<Locale, Aviso> = {
  pt: {
    enviado: "Enviado. Obrigada!",
    incompleto: "Faltou preencher algum campo.",
    imagem: "A imagem precisa ser PNG ou JPG, com até 500 KB.",
    erro: "Não foi possível enviar agora. Tente de novo em alguns minutos.",
  },
  en: {
    enviado: "Sent. Thank you!",
    incompleto: "Some field is missing.",
    imagem: "The image must be a PNG or JPG of up to 500 KB.",
    erro: "It could not be sent right now. Please try again in a few minutes.",
  },
};

/** Formulário público. Mostra o aviso de sucesso ou de erro no idioma da página. */
export function Formulario({
  acao,
  idioma,
  botao,
  sucesso,
  children,
}: {
  acao: (antes: Envio, form: FormData) => Promise<Envio>;
  idioma: Locale;
  botao: string;
  sucesso?: string;
  children: ReactNode;
}) {
  const [envio, enviar, enviando] = useActionState(acao, "parado");
  return (
    <form action={enviar} className="grid gap-4">
      {children}
      {/* Só robô preenche este campo. */}
      <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="flex flex-wrap items-center gap-4">
        <button className="bt" disabled={enviando}>
          {botao}
        </button>
        <p role="status">
          {envio === "enviado" && sucesso ? sucesso : envio !== "parado" && AVISOS[idioma][envio]}
        </p>
      </div>
    </form>
  );
}

/** Campo com o nome em cima. */
export function Campo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 font-semibold">
      {nome}
      {children}
    </label>
  );
}
