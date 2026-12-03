"use client";

import { useState } from "react";

export function CopiarEmail({
  email,
  copiar,
  copiado,
}: {
  email: string;
  copiar: string;
  copiado: string;
}) {
  const [feito, setFeito] = useState(false);

  return (
    <div className="mail">
      <a href={`mailto:${email}`}>{email}</a>
      <button
        className="bt"
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(email).then(() => setFeito(true));
        }}
      >
        {feito ? copiado : copiar}
      </button>
    </div>
  );
}
