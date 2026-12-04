// Datas sempre no fuso de Brasília. Sem isso, o servidor (que fica em UTC) e o
// navegador mostram horas e até dias diferentes.
const FUSO = "America/Sao_Paulo";

export function formatarData(
  data: string | Date,
  opcoes: Intl.DateTimeFormatOptions = { dateStyle: "long" },
  idioma = "pt",
) {
  const d = new Date(data);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(idioma === "en" ? "en-US" : "pt-BR", {
    timeZone: FUSO,
    ...opcoes,
  }).format(d);
}

/** Dia em Brasília no formato 2026-12-03. */
export function diaEmBrasilia(data: string | Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date(data));
}

/** "há 3 horas", "ontem". */
export function haQuantoTempo(data: string | null | undefined) {
  const quando = new Date(data ?? "").getTime();
  if (Number.isNaN(quando)) return "";
  const formato = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const minutos = Math.round((quando - Date.now()) / 60_000);
  if (Math.abs(minutos) < 60) return formato.format(minutos, "minute");
  const horas = Math.round(minutos / 60);
  if (Math.abs(horas) < 24) return formato.format(horas, "hour");
  return formato.format(Math.round(horas / 24), "day");
}

/** Hora da notícia de hoje ("09:46") ou o dia das anteriores ("19/08"). */
export function horaOuDia(data: string | null | undefined) {
  if (!data) return "";
  return diaEmBrasilia(data) === diaEmBrasilia()
    ? formatarData(data, { hour: "2-digit", minute: "2-digit" })
    : formatarData(data, { day: "2-digit", month: "2-digit" });
}
