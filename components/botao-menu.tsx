"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

/** Botão que abre o menu nas telas pequenas. Fecha ao escolher, ao tocar fora e com Esc. */
export function BotaoMenu({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !caixa.current?.contains(e.target as Node)) {
        setAberto(false);
      }
    };
    document.addEventListener("pointerdown", fechar);
    document.addEventListener("keydown", fechar);
    return () => {
      document.removeEventListener("pointerdown", fechar);
      document.removeEventListener("keydown", fechar);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="menu-pequeno">
      <button
        type="button"
        className="menu-botao"
        onClick={() => setAberto(!aberto)}
        aria-label="Menu"
        aria-expanded={aberto}
      >
        {aberto ? <X size={20} /> : <Menu size={20} />}
      </button>
      {aberto && (
        <nav className="menu-aberto" onClick={() => setAberto(false)}>
          {children}
        </nav>
      )}
    </div>
  );
}
