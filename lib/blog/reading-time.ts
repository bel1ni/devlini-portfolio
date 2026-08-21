// Tempo de leitura estimado a partir do corpo do post (~200 palavras/min).
export function readingTime(body: string | null | undefined): number {
  if (!body) return 1;
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
