"use client";

import { Moon, Sun } from "lucide-react";

/** Troca claro e escuro. O tema salvo é aplicado pelo script do layout, antes da pintura. */
export default function ThemeToggle() {
  function trocar() {
    const raiz = document.documentElement;
    const tema = raiz.dataset.theme === "dark" ? "light" : "dark";
    raiz.dataset.theme = tema;
    try {
      localStorage.setItem("belagro:theme", tema);
    } catch {
      // sem armazenamento, vale só nesta visita
    }
  }

  return (
    <button
      type="button"
      onClick={trocar}
      aria-label="Trocar entre tema claro e escuro"
      className="flex size-11 items-center justify-center rounded-full transition hover:bg-zinc-200 dark:hover:bg-zinc-800"
    >
      <Moon size={18} className="dark:hidden" />
      <Sun size={18} className="hidden dark:block" />
    </button>
  );
}
