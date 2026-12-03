"use client";

import { useState } from "react";

const LETRAS = [
  "M226.8 44H327.8V68H252.24V115H321.8V139H252.24V188H327.8V212H226.8Z",
  "M343.76 44H371.74L415.6 171.36L459.45 44H487.44L429.59 212H401.61Z",
  "M510.24 44H535.68V188H602.24V212H510.24Z",
  "M634.16 44H659.6V212H634.16Z",
  "M705.2 44H735.73L807.28 167.94V44H832.72V212H802.19L730.64 88.06V212H705.2Z",
  "M878.32 44H903.76V212H878.32Z",
];

/** Logo da DEVLINI. Com o mouse em cima, a linha do D se desenha e solta as letras. */
export function Marca() {
  const [anima, setAnima] = useState(false);

  return (
    <svg
      viewBox="24 44 880 168"
      aria-hidden="true"
      className={anima ? "anima" : undefined}
      onMouseEnter={() => setAnima(true)}
      onAnimationEnd={(e) => {
        // Toca até a última letra, mesmo que o mouse já tenha saído.
        if (e.target === e.currentTarget.lastElementChild) setAnima(false);
      }}
    >
      <path
        className="traco"
        pathLength={1}
        d="M24 56H108A72 72 0 0 1 108 200H36V152H108A24 24 0 0 0 108 104H24"
      />
      {LETRAS.map((d, i) => (
        <path key={d} d={d} style={{ animationDelay: `${1.25 + i * 0.07}s` }} />
      ))}
    </svg>
  );
}
