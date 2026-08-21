"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function RssSubscribe({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard indisponível — o usuário ainda pode selecionar o texto
    }
  }

  return (
    <div className="mt-4 flex items-center gap-2 rounded-xl border border-zinc-200 bg-white p-2 pl-4">
      <code className="min-w-0 flex-1 truncate font-mono text-sm text-zinc-700">
        {url}
      </code>
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.97]"
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied ? "Copiado!" : "Copiar"}
      </button>
    </div>
  );
}
