"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CHAVE = "agro-journal-cookie-consent";

export default function CookieConsent() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => setVisivel(!localStorage.getItem(CHAVE)), []);

  if (!visivel) return null;

  return (
    <div className="cartao fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-3xl flex-col gap-4 p-5 shadow-lg sm:flex-row sm:items-center">
      <p className="texto-suave text-sm leading-6">
        Este site usa cookies para medir a audiência e mostrar anúncios. Veja a{" "}
        <Link href="/agro/privacidade" className="underline">
          política de privacidade
        </Link>
        .
      </p>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(CHAVE, String(Date.now()));
          setVisivel(false);
        }}
        className="botao shrink-0"
      >
        Entendi
      </button>
    </div>
  );
}
