// Live Blue Ridge: match the view to the real season, time of day and weather in the mountains.
// Time and season use Eastern Time; weather comes from Open-Meteo (free, no key) for Asheville, NC.
import { SCENES } from '../engine/scenery.js';

const SPOT = { name: 'Asheville, NC', lat: 35.6, lon: -82.55 };
const byName = (n) => SCENES.findIndex((s) => s.name === n);

const VIEW_FOR = {
  spring: { dawn: 'Misty morning', day: 'Spring', dusk: 'Golden hour', night: 'Moonlit night' },
  summer: { dawn: 'Sea of clouds', day: 'Summer', dusk: 'Golden hour', night: 'Moonlit night' },
  fall: { dawn: 'Dawn', day: 'Fall', dusk: 'Overlook at sunset', night: 'Moonlit night' },
  winter: { dawn: 'Winter snow', day: 'Winter snow', dusk: 'Blue hour', night: 'Moonlit night' },
};

/** Season and time of day right now in the Blue Ridge (Eastern Time). */
export function mountainClock(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(date).map((p) => [p.type, p.value]));
  const month = Number(parts.month), hour = Number(parts.hour);
  const season = month >= 3 && month <= 5 ? 'spring' : month <= 8 && month >= 6 ? 'summer' : month >= 9 && month <= 11 ? 'fall' : 'winter';
  const time = hour >= 5 && hour < 8 ? 'dawn' : hour >= 8 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night';
  const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(date);
  return { season, time, clock, month };
}

/** WMO weather code → what the site can show. */
function readWeather(code) {
  if (code >= 95) return { kind: 'storm', words: 'Thunderstorms' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { kind: 'snow', words: 'Snow' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { kind: 'rain', words: code >= 63 && code !== 80 ? 'Rain' : 'Light rain' };
  if (code === 45 || code === 48) return { kind: 'fog', words: 'Fog' };
  if (code >= 2) return { kind: 'cloud', words: 'Cloudy' };
  return { kind: 'clear', words: 'Clear' };
}

export async function fetchWeather(signal) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${SPOT.lat}&longitude=${SPOT.lon}&current=weather_code,precipitation&timezone=America%2FNew_York`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const j = await res.json();
  return { ...readWeather(j.current.weather_code), precip: j.current.precipitation ?? 0 };
}

/**
 * The view and sounds for right now. `weather` may be null (offline, or a host that blocks the request):
 * then only the season and time of day are used.
 */
export function liveState(weather, date = new Date()) {
  const { season, time, clock, month } = mountainClock(date);
  let view = VIEW_FOR[season][time];
  if (weather?.kind === 'storm') view = 'Storm clearing';
  else if (weather?.kind === 'snow') view = time === 'night' ? 'Moonlit night' : 'Winter snow';
  else if (weather?.kind === 'fog' && (time === 'dawn' || time === 'day')) view = 'Misty morning';
  const wet = weather && (weather.kind === 'rain' || weather.kind === 'storm');
  return {
    scene: byName(view),
    rain: wet ? Math.min(90, Math.round(35 + weather.precip * 25)) : 0,
    thunder: weather?.kind === 'storm',
    // katydids and crickets sing on warm nights from midsummer into fall (common true katydid: July–November)
    insects: month >= 7 && month <= 10 && (time === 'dusk' || time === 'night') && weather?.kind !== 'snow',
    label: ['Live', SPOT.name, clock, weather?.words].filter(Boolean).join(' · '),
  };
}
