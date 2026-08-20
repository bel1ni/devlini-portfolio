"use client";

import { useCallback, useEffect, useState } from "react";
import { CloudSun, MapPin, Search } from "lucide-react";

// Clima por cidade escolhida pelo leitor — sem pedir geolocalização ao carregar
// (o antigo card caía quase sempre em "Localização bloqueada"). Dados do
// open-meteo (gratuito, sem chave): geocoding + previsão de 3 dias.

const STORAGE_KEY = "belagro:cidade";
const DEFAULT_CITY = "São Paulo";

// weather_code do open-meteo → rótulo + emoji, agrupado no essencial.
function describe(code: number): { label: string; icon: string } {
  if (code === 0) return { label: "Céu limpo", icon: "☀️" };
  if (code <= 3) return { label: "Parcialmente nublado", icon: "⛅" };
  if (code <= 48) return { label: "Nevoeiro", icon: "🌫️" };
  if (code <= 67) return { label: "Chuva", icon: "🌧️" };
  if (code <= 77) return { label: "Neve", icon: "🌨️" };
  if (code <= 82) return { label: "Pancadas", icon: "🌦️" };
  if (code <= 99) return { label: "Tempestade", icon: "⛈️" };
  return { label: "—", icon: "🌡️" };
}

const weekday = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" });

type Weather = {
  city: string;
  temp: number;
  code: number;
  days: { date: string; min: number; max: number; rain: number }[];
};

export default function WeatherPanel() {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [input, setInput] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async (name: string) => {
    setStatus("loading");
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          name
        )}&count=1&language=pt&country=BR`
      );
      const geo = await geoRes.json();
      const place = geo?.results?.[0];
      if (!place) {
        setStatus("error");
        return;
      }

      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3`
      );
      const data = await res.json();

      setWeather({
        city: place.name,
        temp: Math.round(data.current.temperature_2m),
        code: data.current.weather_code,
        days: data.daily.time.map((date: string, i: number) => ({
          date,
          min: Math.round(data.daily.temperature_2m_min[i]),
          max: Math.round(data.daily.temperature_2m_max[i]),
          rain: data.daily.precipitation_probability_max[i] ?? 0,
        })),
      });
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) || DEFAULT_CITY;
    setCity(stored);
    load(stored);
  }, [load]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const name = input.trim();
    if (!name) return;
    setCity(name);
    window.localStorage.setItem(STORAGE_KEY, name);
    setInput("");
    load(name);
  }

  const current = weather ? describe(weather.code) : null;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Clima no campo
        </h2>
        <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <CloudSun className="size-4" />
        </span>
      </div>

      {status === "loading" && (
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
          Carregando previsão…
        </p>
      )}

      {status === "error" && (
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
          Não achei essa cidade. Tente o nome completo.
        </p>
      )}

      {status === "ready" && weather && (
        <>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">
              {current?.icon}
            </span>
            <div>
              <p className="text-2xl font-bold leading-none text-zinc-900 dark:text-zinc-100">
                {weather.temp}°C
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                <MapPin className="size-3" /> {weather.city} · {current?.label}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {weather.days.map((day) => (
              <div
                key={day.date}
                className="rounded-lg border border-zinc-100 bg-zinc-50 p-2 text-center dark:border-zinc-800 dark:bg-zinc-800/40"
              >
                <p className="text-[11px] font-medium capitalize text-zinc-500 dark:text-zinc-400">
                  {weekday(day.date)}
                </p>
                <p className="mt-1 text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {day.max}°
                  <span className="font-normal text-zinc-400 dark:text-zinc-500">
                    /{day.min}°
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-emerald-700 dark:text-emerald-400">
                  💧 {day.rain}%
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 focus-within:border-emerald-600 dark:border-zinc-700 dark:bg-zinc-950">
          <Search className="size-3.5 shrink-0 text-zinc-400" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mudar cidade"
            aria-label="Mudar cidade"
            className="w-full min-w-0 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
          />
        </div>
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
        >
          Ver
        </button>
      </form>
    </section>
  );
}
