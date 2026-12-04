"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { formatarData } from "@/lib/datas";
import { apagar } from "@/lib/painel";

type Recado = { id: string; titulo: string; detalhe: string; texto: string | null; link: string | null; data: string };

/** Comentários do blog ou pedidos de anúncio, com o botão de apagar. */
export function Recados({ tabela, inicial, nada }: { tabela: string; inicial: Recado[]; nada: string }) {
  const [recados, setRecados] = useState(inicial);
  const [aviso, setAviso] = useState("");

  if (recados.length === 0) return <p>{nada}</p>;
  return (
    <>
      <ul className="recados">
        {recados.map((r) => (
          <li key={r.id}>
            <div>
              <b>{r.titulo}</b>
              <small>
                {[r.detalhe, formatarData(r.data, { dateStyle: "short", timeStyle: "short" })].filter(Boolean).join(", ")}
              </small>
              {r.texto && <p>{r.texto}</p>}
              {r.link && (
                <a href={r.link} target="_blank" rel="noopener noreferrer">
                  {r.link}
                </a>
              )}
            </div>
            <button
              type="button"
              aria-label="Apagar"
              title="Apagar"
              onClick={async () => {
                if (!confirm("Apagar para sempre?")) return;
                try {
                  await apagar(tabela, r.id);
                  setRecados((antes) => antes.filter((x) => x.id !== r.id));
                } catch (erro) {
                  setAviso((erro as Error).message);
                }
              }}
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{aviso}</p>
    </>
  );
}
