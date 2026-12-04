"use client";

import { useEffect, useState } from "react";
import { formatarData } from "@/lib/datas";

const CHAVE = "belagro:cidade";

// Código do tempo do Open-Meteo. Vale a primeira linha cujo limite não foi passado.
const TEMPO: [number, string][] = [
  [0, "céu limpo"], [3, "parcialmente nublado"], [48, "nevoeiro"], [67, "chuva"], [77, "neve"],
  [82, "pancadas de chuva"], [99, "tempestade"],
];

type Clima = {
  cidade: string;
  agora: string;
  dias: { data: string; min: number; max: number; chuva: number }[];
};

async function buscar(nome: string): Promise<Clima | null> {
  const cidades = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: nome, count: "1", language: "pt", countryCode: "BR" })}`,
  ).then((r) => r.json());
  const cidade = cidades.results?.[0];
  if (!cidade) return null;

  const { current, daily } = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${cidade.latitude}&longitude=${cidade.longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3`,
  ).then((r) => r.json());

  const tempo = TEMPO.find(([limite]) => current.weather_code <= limite)?.[1];
  return {
    cidade: `${cidade.name}, ${cidade.admin1}`,
    agora: `${Math.round(current.temperature_2m)} °C, ${tempo}`,
    dias: daily.time.map((data: string, i: number) => ({
      data,
      min: Math.round(daily.temperature_2m_min[i]),
      max: Math.round(daily.temperature_2m_max[i]),
      chuva: daily.precipitation_probability_max[i] ?? 0,
    })),
  };
}

export default function WeatherPanel() {
  const [clima, setClima] = useState<Clima>();
  const [aviso, setAviso] = useState("Carregando a previsão...");

  async function carregar(nome: string) {
    setAviso("Carregando a previsão...");
    try {
      const novo = await buscar(nome);
      setAviso(novo ? "" : "Não achei essa cidade. Tente o nome completo.");
      if (novo) {
        setClima(novo);
        localStorage.setItem(CHAVE, nome);
      }
    } catch {
      setAviso("A previsão está fora do ar agora.");
    }
  }

  useEffect(() => {
    carregar(localStorage.getItem(CHAVE) || "São Paulo");
  }, []);

  return (
    <section className="cartao p-5">
      <h2 className="titulo-secao">Clima{clima && ` em ${clima.cidade}`}</h2>

      {clima && (
        <>
          <p className="mt-2 text-xl font-bold">{clima.agora}</p>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {clima.dias.map((dia) => (
              <li key={dia.data} className="rounded-lg bg-zinc-100 p-2 text-center text-sm dark:bg-zinc-800">
                {formatarData(`${dia.data}T12:00:00-03:00`, { weekday: "short" })}
                <b className="block">
                  {dia.min}° a {dia.max}°
                </b>
                chuva {dia.chuva}%
              </li>
            ))}
          </ul>
        </>
      )}

      <p role="status" className={`texto-suave text-sm ${aviso ? "mt-3" : ""}`}>
        {aviso}
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const nome = String(new FormData(e.currentTarget).get("cidade")).trim();
          if (nome) carregar(nome);
          e.currentTarget.reset();
        }}
        className="mt-4 flex gap-2"
      >
        <input name="cidade" placeholder="Mudar cidade" aria-label="Mudar cidade" className="campo" />
        <button type="submit" className="botao shrink-0">
          Ver
        </button>
      </form>
    </section>
  );
}
