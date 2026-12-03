"use client";

/** Abertura com a luz que segue o mouse. */
export function Heroi({ children }: { children: React.ReactNode }) {
  return (
    <section
      className="heroi"
      onMouseMove={(e) => {
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </section>
  );
}
