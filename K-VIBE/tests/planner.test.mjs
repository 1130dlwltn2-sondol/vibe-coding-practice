import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeState, generateItinerary, encodePlan, decodePlan, partnerLinksFor,
} from '../js/planner.js';
import { PLACES, CITIES } from '../js/data/places.js';
import { PARTNERS } from '../js/data/partners.js';

const base = { city: 'seoul', days: 3, interests: ['food', 'kpop'], pace: 'balanced' };

test('every city has places with valid shape', () => {
  for (const c of CITIES) {
    const list = PLACES[c.id];
    assert.ok(list && list.length >= 12, `${c.id} needs >=12 places`);
    for (const p of list) {
      assert.ok(p.id && p.name.en && p.name.ko && p.area && p.tags.length);
      assert.ok(['morning', 'afternoon', 'evening'].includes(p.slot));
    }
    assert.equal(new Set(list.map(p => p.id)).size, list.length, `${c.id} ids unique`);
  }
});

test('normalizeState clamps days and fills defaults', () => {
  assert.equal(normalizeState({ ...base, days: 0 }).days, 1);
  assert.equal(normalizeState({ ...base, days: 99 }).days, 7);
  assert.equal(normalizeState({ ...base, days: 'abc' }).days, 3);
  assert.equal(normalizeState({ ...base, pace: 'turbo' }).pace, 'balanced');
  assert.deepEqual(normalizeState({ ...base, interests: ['food', 'bogus'] }).interests, ['food']);
});

test('generateItinerary returns requested days and pace length', () => {
  const plan = generateItinerary(base);
  assert.equal(plan.city, 'seoul');
  assert.equal(plan.days.length, 3);
  for (const d of plan.days) assert.equal(d.items.length, 3);
});

test('no duplicate places across the trip', () => {
  const plan = generateItinerary({ ...base, days: 7, pace: 'packed' });
  const ids = plan.days.flatMap(d => d.items.map(p => p.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('fewer places than slots shortens days instead of repeating', () => {
  const tiny = { seoul: PLACES.seoul.slice(0, 5) };
  const plan = generateItinerary({ ...base, days: 3, pace: 'packed' }, tiny);
  const ids = plan.days.flatMap(d => d.items.map(p => p.id));
  assert.equal(ids.length, 5);
  assert.equal(new Set(ids).size, 5);
});

test('empty interests uses all places', () => {
  const plan = generateItinerary({ ...base, interests: [] });
  assert.equal(plan.days.flatMap(d => d.items).length, 9);
});

test('interests are preferred', () => {
  const plan = generateItinerary({ ...base, interests: ['food'], days: 1 });
  assert.ok(plan.days[0].items.some(p => p.tags.includes('food')));
});

test('items within a day are ordered morning→afternoon→evening', () => {
  const order = { morning: 0, afternoon: 1, evening: 2 };
  for (const d of generateItinerary(base).days) {
    const s = d.items.map(p => order[p.slot]);
    assert.deepEqual(s, [...s].sort((a, b) => a - b));
  }
});

test('deterministic', () => {
  assert.deepEqual(generateItinerary(base), generateItinerary(base));
});

test('unknown city returns null', () => {
  assert.equal(generateItinerary({ ...base, city: 'atlantis' }), null);
});

test('encode/decode round-trips', () => {
  const s = normalizeState(base);
  assert.deepEqual(decodePlan(encodePlan(s)), s);
});

test('decodePlan rejects garbage', () => {
  for (const bad of ['', '#', '%%%', 'not-base64!', encodeURIComponent('{"city":"atlantis"}'), null, undefined]) {
    assert.equal(decodePlan(bad), null, String(bad));
  }
});

test('partnerLinksFor filters by city and keeps placeholder ids', () => {
  const links = partnerLinksFor('jeju');
  assert.ok(links.length >= 3);
  for (const l of links) assert.ok(l.cities === '*' || l.cities.includes('jeju'));
  assert.ok(PARTNERS.every(p => p.url.startsWith('https://')));
});

test('each full day mixes time slots (no all-evening days)', () => {
  for (const city of ['seoul', 'busan', 'jeju', 'gyeongju', 'jeonju']) {
    for (const interests of [[], ['food', 'nature'], ['history']]) {
      const plan = generateItinerary({ city, days: 3, interests, pace: 'balanced' });
      for (const d of plan.days) {
        const slots = new Set(d.items.map(p => p.slot));
        assert.ok(slots.size >= 2, `${city} ${interests} day ${d.day}: ${[...slots]}`);
      }
    }
  }
});
