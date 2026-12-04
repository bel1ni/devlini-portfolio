"use client";

import { useState } from "react";

/** Botão que copia um texto e avisa que copiou. */
export function Copiar({ texto, copiar, copiado }: { texto: string; copiar: string; copiado: string }) {
  const [feito, setFeito] = useState(false);
  return (
    <button
      className="bt"
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(texto);
        setFeito(true);
        setTimeout(() => setFeito(false), 2500);
      }}
    >
      {feito ? copiado : copiar}
    </button>
  );
}
