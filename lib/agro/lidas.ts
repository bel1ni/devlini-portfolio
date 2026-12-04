// Notícias que a pessoa já abriu, guardadas só neste navegador.
const CHAVE = "agro-journal-read-news";
const MAXIMO = 300;

export function getLidas(): string[] {
  try {
    const lidas = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    return Array.isArray(lidas) ? lidas : [];
  } catch {
    return [];
  }
}

export function marcarLida(id: string) {
  try {
    const lidas = [...new Set([...getLidas(), id])].slice(-MAXIMO);
    localStorage.setItem(CHAVE, JSON.stringify(lidas));
  } catch {
    // navegador sem armazenamento: só não marca
  }
}
