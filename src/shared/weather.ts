import type { WeatherData, WxDay } from './types.js';

export async function fetchOpenMeteo(lat: number, lon: number): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m` +
    `&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=auto`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Weather fetch failed');
  const j = await r.json();

  // Map Open-Meteo → WeatherData
  const todayIdx = 0;

  const dailyDates: string[] = j.daily?.time ?? [];
  const tMinDaily: number[] = j.daily?.temperature_2m_min ?? [];
  const tMaxDaily: number[] = j.daily?.temperature_2m_max ?? [];
  const pDaily: number[] = j.daily?.precipitation_probability_max ?? [];
  const windDaily: number[] = j.daily?.wind_speed_10m_max ?? [];

  const forecast: WxDay[] = dailyDates.map((date, i) => ({
    date,
    tMin: roundNum(tMinDaily[i]),
    tMax: roundNum(tMaxDaily[i]),
    rainProb: roundNum(pDaily[i]),
    wind: roundNum(windDaily[i]),
  }));

  // RH current: average last few hourly points if available
  const rhHourly: number[] = j.hourly?.relative_humidity_2m ?? [];
  const windHourly: number[] = j.hourly?.wind_speed_10m ?? [];
  const lastRh = avgTail(rhHourly, 3) ?? 60;
  const lastWind = avgTail(windHourly, 3) ?? (forecast[0]?.wind ?? 10);

  const current = {
    tMin: forecast[todayIdx]?.tMin ?? roundNum(j.current?.temperature_2m ?? 0),
    tMax: forecast[todayIdx]?.tMax ?? roundNum(j.current?.temperature_2m ?? 0),
    rh: roundNum(lastRh),
    rainProb: forecast[todayIdx]?.rainProb ?? 0,
    wind: roundNum(lastWind),
  };

  return { current, forecast };
}

export const formatTemperature = (t?: number) =>
  t == null || Number.isNaN(t) ? '–' : `${Math.round(t)}°C`;

// UI helper used like getWeatherIcon(rainProb, tMax)
export function getWeatherIcon(rainProb: number = 0, tMax: number = 0): string {
  if (rainProb >= 60) return '🌧️';
  if (tMax >= 32) return '☀️';
  return '⛅';
}

// utils
const roundNum = (n: any) => (typeof n === 'number' ? Math.round(n) : 0);
const avgTail = (arr: number[], n: number) =>
  arr && arr.length ? arr.slice(-n).reduce((a, b) => a + b, 0) / Math.min(n, arr.length) : undefined;