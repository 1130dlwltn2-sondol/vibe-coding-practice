import { PLACES, CITIES } from './data/places.js';
import { PARTNERS } from './data/partners.js';

export const INTERESTS = ['kpop', 'food', 'nature', 'history', 'shopping', 'nightlife'];
export const PACES = { relaxed: 2, balanced: 3, packed: 4 };
const SLOT_ORDER = { morning: 0, afternoon: 1, evening: 2 };
const DEFAULT_DAYS = 3;

export function normalizeState(raw = {}) {
  const n = Math.round(Number(raw.days));
  const days = Number.isFinite(n) ? Math.min(7, Math.max(1, n)) : DEFAULT_DAYS;
  const interests = Array.isArray(raw.interests)
    ? INTERESTS.filter(i => raw.interests.includes(i)) : [];
  const pace = Object.hasOwn(PACES, raw.pace) ? raw.pace : 'balanced';
  return { city: String(raw.city ?? '').toLowerCase(), days, interests, pace };
}

export function generateItinerary(rawState, places = PLACES) {
  const state = normalizeState(rawState);
  const list = places[state.city];
  if (!Array.isArray(list) || list.length === 0) return null;

  const score = p => state.interests.length === 0 ? 1
    : p.tags.filter(t => state.interests.includes(t)).length;
  const ranked = list.map((p, i) => ({ p, s: score(p), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, state.days * PACES[state.pace])
    .map(x => x.p);

  // Build each day greedily: prefer an unused time slot first, then staying in the day's first area.
  const pool = [...ranked];
  const days = [];
  for (let d = 0; d < state.days; d++) {
    const size = Math.ceil(pool.length / (state.days - d));
    const items = [];
    while (items.length < size) {
      const used = new Set(items.map(p => p.slot));
      const anchor = items[0]?.area;
      let best = 0, bestScore = -1;
      pool.forEach((p, i) => {
        const sc = (used.has(p.slot) ? 0 : 2) + (p.area === anchor ? 1 : 0);
        if (sc > bestScore) { best = i; bestScore = sc; }
      });
      items.push(pool.splice(best, 1)[0]);
    }
    items.sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
    days.push({ day: d + 1, items });
  }
  return { city: state.city, days };
}

const toB64Url = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64Url = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));

export function encodePlan(state) {
  const s = normalizeState(state);
  return toB64Url(JSON.stringify({ c: s.city, d: s.days, i: s.interests, p: s.pace }));
}

export function decodePlan(str) {
  if (typeof str !== 'string') return null;
  const body = str.replace(/^#/, '');
  if (!body) return null;
  try {
    const o = JSON.parse(fromB64Url(body));
    if (!o || typeof o !== 'object' || !CITIES.some(c => c.id === o.c)) return null;
    return normalizeState({ city: o.c, days: o.d, interests: o.i, pace: o.p });
  } catch {
    return null;
  }
}

export function partnerLinksFor(city, partners = PARTNERS) {
  return partners.filter(p => p.cities === '*' || p.cities.includes(city));
}
