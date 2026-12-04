"use client";

import { useEffect, useRef, useState } from "react";
import type { Caso } from "@/content/inicio";

const TRACO = 6; // metade da espessura da linha
const CELULAR = 320; // largura usada até a página medir a de verdade

/** Caminho do vai e vem, passando pelas `n` primeiras camadas. */
function caminho(n: number, total: number, largura: number) {
  const altura = largura < 440 ? 96 : 70; // igual à altura das camadas no CSS
  const raio = altura / 2;
  let d = `M0 ${TRACO}`;
  let x = 0;
  let y = TRACO;
  for (let i = 0; i < n; i++) {
    const direita = i % 2 === 0;
    y = TRACO + i * altura;
    if (i === total - 1) x = largura;
    else x = direita ? largura - raio - TRACO : raio + TRACO;
    d += `H${x}`;
    if (i < n - 1) d += `A${raio} ${raio} 0 0 ${direita ? 1 : 0} ${x} ${y + altura}`;
  }
  return { d, x, y };
}

/** Simulação das travas da IA: a mensagem anda até a camada que a segura. */
export function Prova({
  titulo,
  camadas,
  casos,
}: {
  titulo: string;
  camadas: string[];
  casos: Caso[];
}) {
  const [atual, setAtual] = useState(2);
  const [vez, setVez] = useState(0);
  const [largura, setLargura] = useState(0);
  const trilho = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const medir = () => setLargura(Math.round(el.clientWidth));
    medir();
    const olho = new ResizeObserver(medir);
    olho.observe(el);
    return () => olho.disconnect();
  }, []);

  const caso = casos[atual] ?? casos[0];
  const n = caso.notas.length;
  const total = camadas.length;
  const parou = n < total;
  const rota = caminho(n, total, largura || CELULAR);

  return (
    <section className="prova">
      <h2>{titulo}</h2>
      <div className="msgs">
        {casos.map((c, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === atual}
            onClick={() => {
              setAtual(i);
              setVez(vez + 1);
            }}
          >
            {c.texto}
          </button>
        ))}
      </div>
      <div ref={trilho} className="medida" aria-live="polite">
        {/* A chave recria o trecho e recomeça a animação a cada mensagem. */}
        <div key={vez} className={`anima n${n}`}>
          <div className="trilho">
            <svg
              aria-hidden="true"
              // Sem medida, o desenho estica até a largura do celular: aparece antes do código carregar.
              {...(!largura && {
                className: "sem-medida",
                viewBox: `0 0 ${CELULAR} ${total * 96}`,
                preserveAspectRatio: "none",
              })}
            >
              <path className="leito" d={caminho(total, total, largura || CELULAR).d} />
              <path className="anda" pathLength={1} d={rota.d} />
              {parou && (
                <rect className="barra" x={rota.x - 6} y={rota.y - 16} width={12} height={32} rx={6} />
              )}
            </svg>
            <ol className="camadas">
              {camadas.map((nome, i) => (
                <li key={i} className={i >= n ? "fora" : parou && i === n - 1 ? "para" : undefined}>
                  <b>{nome}</b>
                  <span>{caso.notas[i]}</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="resp">{caso.resposta}</p>
        </div>
      </div>
    </section>
  );
}
