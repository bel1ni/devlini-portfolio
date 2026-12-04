import "server-only";

// Toda a IA do BELAGRO passa por aqui, e SÓ com modelos GRATUITOS (final ":free").
// O "openrouter/auto" escolhia modelos pagos e gerou dívida: nunca voltar a usar.
// Os gratuitos mudam de tempos em tempos. Lista atual: https://openrouter.ai/models?q=free
const FREE_MODELS = [
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "baidu/ernie-5.5-flash-preview:free",
];

type Message = { role: "system" | "user" | "assistant"; content: string };

// Alguns modelos devolvem o raciocínio, em inglês, no lugar da resposta.
const REASONING =
  /\b(we need to|i need to|let's|the user wants|must be between|no markdown|paragraph [12]|draft:|okay,|first, i)/i;

/**
 * Pede um texto à IA. Se um modelo estiver cheio, fora do ar ou responder errado, tenta
 * o próximo, até acabar o tempo. Devolve null se nenhum responder.
 */
export async function chatCompletion(
  messages: Message[],
  { maxTokens = 2000, temperature = 0.4, timeoutMs = 25_000 } = {},
): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;

  const deadline = Date.now() + timeoutMs;

  for (const model of FREE_MODELS) {
    const left = deadline - Date.now();
    if (left < 2_000) break;

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: maxTokens,
          temperature,
          // O raciocínio conta no limite de texto: pouco, para a resposta caber inteira.
          reasoning: { effort: "low", exclude: true },
        }),
        // Um modelo travado não gasta o tempo dos outros.
        signal: AbortSignal.timeout(Math.round(left * 0.6)),
      });

      if (!response.ok) {
        console.warn(`OpenRouter ${model}: ${response.status}`);
        continue;
      }

      const data = await response.json();
      const choice = data?.choices?.[0];
      const content = choice?.message?.content?.trim();
      // "length": o modelo parou no meio da frase.
      if (content && choice.finish_reason !== "length" && !REASONING.test(content)) return content;
    } catch (error) {
      console.warn(`OpenRouter ${model} falhou:`, error);
    }
  }

  return null;
}
