import type { inicio } from "@/content/inicio";

type Cenas = (typeof inicio)["pt"]["cenas"];

const atraso = (s: number) => ({ animationDelay: `${s}s` });

/** Desenho animado de cada sistema. Os dados são exemplos. */
export function Cena({ id, t }: { id: string; t: Cenas }) {
  return (
    <div className="cena" aria-hidden="true">
      {id === "solar" && (
        <>
          {t.conversa.map((fala, i) => (
            <div key={fala} className={i === 1 ? "balao ia" : "balao"} style={atraso(i * 1.15)}>
              {fala}
            </div>
          ))}
          <div className="balao fim" style={atraso(3.5)}>
            {t.enviado}
          </div>
        </>
      )}

      {id === "imobiliaria" && (
        <>
          <div className="ficha">
            <b>{t.ficha.titulo}</b>
            {t.ficha.linhas.map(([nome, valor], i) => (
              <div key={nome}>
                <span>{nome}</span>
                <span style={atraso(0.4 + i)}>{valor}</span>
              </div>
            ))}
          </div>
          <div className="selo">{t.ficha.aviso}</div>
        </>
      )}

      {id === "lanchonetes" && (
        <>
          <div className="fenda" />
          <div className="cupomcx">
            <div className="cupom">
              <b>{t.caixa.titulo}</b>
              <div>
                <span>{t.caixa.contado}</span>
                <span>R$ 1.240</span>
              </div>
              <div>
                <span>{t.caixa.esperado}</span>
                <i />
              </div>
              <div>
                <span>{t.caixa.diferenca}</span>
                <i />
              </div>
              <div>
                <span>{t.caixa.nota}</span>
              </div>
            </div>
          </div>
        </>
      )}

      {id === "veiculos" && (
        <div className="rodizio">
          <div className="novo">{t.rodizio.novo}</div>
          <svg viewBox="0 0 300 110" preserveAspectRatio="none">
            {["M150 0C150 60 50 50 50 110", "M150 0V110", "M150 0C150 60 250 50 250 110"].map((d, i) => (
              <g key={d}>
                <path d={d} />
                <path className="ida" pathLength={1} style={atraso(i * 2)} d={d} />
              </g>
            ))}
          </svg>
          {[1, 2, 3].map((n) => (
            <div key={n} className="vend" style={atraso((n - 1) * 2)}>
              {t.rodizio.vendedor} {n}
            </div>
          ))}
        </div>
      )}

      {id === "agencia" && (
        <>
          <div className="vigia">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} className={i === 6 ? "cai" : undefined} />
            ))}
          </div>
          <div className="selo">{t.falha}</div>
        </>
      )}

      {id === "belgado" && (
        <>
          <div className="brincos">
            {["014", "027", "031", "046", "052", "068", "073", "089"].map((n) => (
              <span key={n} className={n === "031" || n === "089" ? "hoje" : undefined}>
                {n}
              </span>
            ))}
          </div>
          <p className="leg">{t.brincos}</p>
        </>
      )}
    </div>
  );
}
