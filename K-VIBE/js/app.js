import { CITIES } from './data/places.js';
import { STRINGS } from './i18n.js';
import { CONTACT_EMAIL, PRO_PRICE } from './config.js';
import {
  INTERESTS, PACES, normalizeState, generateItinerary, encodePlan, decodePlan, partnerLinksFor,
} from './planner.js';

const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) el.append(k);
  return el;
};

let lang = new URLSearchParams(location.search).get('lang')
  || localStorage.getItem('kvibe-lang')
  || ((navigator.language || '').startsWith('ko') ? 'ko' : 'en');
if (!STRINGS[lang]) lang = 'en';
let state = decodePlan(location.hash) ?? normalizeState({ city: 'seoul', days: 3, interests: ['food'], pace: 'balanced' });
let shown = Boolean(decodePlan(location.hash));
const t = () => STRINGS[lang];

// Wrap each word in a span so motion.js can animate words individually.
function splitWords(el, text) {
  el.setAttribute('aria-label', text);
  el.replaceChildren(...text.split(' ').flatMap((word, i) => [
    ...(i ? [' '] : []),
    h('span', { class: 'w', 'aria-hidden': 'true' }, h('span', { class: 'wi' }, word)),
  ]));
}

function goTo(selector) {
  if (window.KVibeMotion) window.KVibeMotion.scrollTo(selector);
  else document.querySelector(selector).scrollIntoView({ behavior: 'smooth' });
}

function renderCityTrack() {
  $('#city-track').replaceChildren(...CITIES.map((c, i) => h('article', { class: `city-card city-card--${c.id}` },
    h('span', { class: 'city-index' }, String(i + 1).padStart(2, '0')),
    h('h3', {}, c.name[lang]),
    h('p', { class: 'city-ko' }, lang === 'en' ? c.name.ko : c.name.en),
    h('p', { class: 'city-blurb' }, c.blurb[lang]),
    h('button', {
      type: 'button', class: 'btn primary light',
      onclick: () => { state.city = c.id; renderForm(); goTo('#planner'); },
    }, `${t().planCity(c.name[lang])} →`))));
}

function renderStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t()[el.dataset.t]; });
  splitWords($('#hero-title'), t().heroTitle);
  splitWords($('#statement'), t().statement);
  renderCityTrack();
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('#how').replaceChildren(...t().how.map(s => h('li', {}, s)));
  $('#pro-price').textContent = PRO_PRICE;
  const cta = $('#pro-cta');
  if (CONTACT_EMAIL) {
    cta.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('K-VIBE Pro waitlist')}&body=${encodeURIComponent(`Trip: ${location.href}`)}`;
  } else {
    cta.removeAttribute('href');
    cta.onclick = () => { const m = $('#pro-msg'); m.textContent = t().proNoEmail; m.hidden = false; };
  }
}

function renderForm() {
  $('#cities').replaceChildren(...CITIES.map(c => h('button', {
    type: 'button', class: 'city', 'aria-pressed': String(state.city === c.id),
    onclick: () => { state.city = c.id; renderForm(); },
  }, h('strong', {}, c.name[lang]), h('span', {}, c.blurb[lang]))));
  $('#days').value = state.days;
  $('#days-out').textContent = `${state.days} ${t().days}`;
  $('#interests').replaceChildren(...INTERESTS.map(i => h('button', {
    type: 'button', class: 'chip', 'aria-pressed': String(state.interests.includes(i)),
    onclick: () => {
      state.interests = state.interests.includes(i) ? state.interests.filter(x => x !== i) : [...state.interests, i];
      renderForm();
    },
  }, t().interests[i])));
  $('#pace').replaceChildren(...Object.keys(PACES).map(p => h('button', {
    type: 'button', 'aria-pressed': String(state.pace === p),
    onclick: () => { state.pace = p; renderForm(); },
  }, t().paces[p])));
}

const mapUrl = (place, cityName) =>
  `https://map.naver.com/p/search/${encodeURIComponent(`${place.name.ko} ${cityName}`)}`;

function renderResult() {
  const box = $('#result');
  if (!shown) { box.hidden = true; return; }
  const plan = generateItinerary(state);
  const city = CITIES.find(c => c.id === state.city);
  box.hidden = false;
  if (!plan || plan.days.every(d => d.items.length === 0)) {
    box.replaceChildren(h('p', { class: 'card' }, t().empty));
    return;
  }
  const title = t().yourTrip(`${city.name[lang]} ${state.days}${lang === 'ko' ? '일' : '-day'}`);
  const placeItem = p => h('li', { class: `slot-${p.slot}` },
    h('span', { class: 'slot' }, t().slots[p.slot]),
    h('div', {},
      h('strong', {}, p.name[lang]),
      lang === 'en' ? h('span', { class: 'ko' }, ` ${p.name.ko}`) : null,
      h('p', { class: 'tip' }, p.tip[lang]),
      h('p', { class: 'meta' },
        `~${p.hours}${t().hrs} · `,
        h('a', { href: mapUrl(p, city.name.ko), target: '_blank', rel: 'noopener' }, t().map),
        ` · ${p.tags.map(tag => t().interests[tag]).join(', ')}`)));
  const dayCard = d => h('article', { class: 'day card' },
    h('h3', {}, `${t().day} ${d.day}`),
    h('ol', { class: 'timeline' }, d.items.map(placeItem)));
  const partnerCard = p => h('a', { class: 'partner card', href: p.url, target: '_blank', rel: 'sponsored noopener' },
    h('strong', {}, p.label[lang]), h('span', {}, p.desc[lang]));

  box.replaceChildren(
    h('div', { class: 'result-head' },
      h('h2', {}, title),
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn', onclick: share }, t().share),
        h('button', { type: 'button', class: 'btn', onclick: () => window.print() }, t().print),
        h('a', { class: 'btn ghost', href: '#planner' }, t().edit))),
    h('div', { class: 'days' }, plan.days.filter(d => d.items.length).map(dayCard)),
    h('section', { class: 'prep' },
      h('h2', {}, t().prepTitle),
      h('p', { class: 'muted' }, t().prepSub),
      h('div', { class: 'partners' }, partnerLinksFor(state.city).map(partnerCard))),
  );
  document.dispatchEvent(new CustomEvent('kvibe:result'));
}

async function share() {
  const url = `${location.origin}${location.pathname}#${encodePlan(state)}`;
  try { await navigator.clipboard.writeText(url); } catch { /* clipboard blocked: URL is still in the address bar */ }
  toast(t().copied);
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1800);
}

function renderAll() {
  renderStatic(); renderForm(); renderResult();
  document.dispatchEvent(new CustomEvent('kvibe:rendered'));
}

$('#days').addEventListener('input', e => { state.days = Number(e.target.value); renderForm(); });
$('#go').addEventListener('click', () => {
  state = normalizeState(state);
  shown = true;
  history.replaceState(null, '', `#${encodePlan(state)}`);
  renderResult();
  goTo('#result');
});
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang; localStorage.setItem('kvibe-lang', lang); renderAll();
}));
window.addEventListener('hashchange', () => {
  const s = decodePlan(location.hash);
  if (s) { state = s; shown = true; renderForm(); renderResult(); }
});

renderAll();
