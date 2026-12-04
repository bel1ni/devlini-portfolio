/** Dados que o Google lê para entender a página (schema.org). */
export function DadosGoogle({ dados }: { dados: Record<string, unknown> }) {
  const texto = JSON.stringify({ "@context": "https://schema.org", ...dados });
  return (
    <script
      type="application/ld+json"
      // O "<" trocado impede que um texto feche a tag antes da hora.
      dangerouslySetInnerHTML={{ __html: texto.replace(/</g, "\\u003c") }}
    />
  );
}
