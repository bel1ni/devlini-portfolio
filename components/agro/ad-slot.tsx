"use client";

import { useEffect } from "react";

const cliente = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/** Espaço do Google AdSense. Sem as variáveis, não mostra nada. */
export default function AdSlot({ slot }: { slot?: string }) {
  useEffect(() => {
    if (!cliente || !slot) return;
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle ??= []).push({});
  }, [slot]);

  if (!cliente || !slot) return null;

  return (
    <div className="mt-10">
      <p className="texto-suave mb-1 text-center text-sm">Publicidade</p>
      <ins
        className="adsbygoogle block"
        data-ad-client={cliente}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
