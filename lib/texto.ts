/** Protege texto que vai dentro de HTML ou XML. */
export function escapar(texto: string) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** "Meu 1º post!" vira "meu-1-post": usado nos endereços das páginas. */
export function paraEndereco(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Minutos de leitura, a 200 palavras por minuto. */
export function minutosDeLeitura(texto: string | null | undefined) {
  const palavras = (texto ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palavras / 200));
}
