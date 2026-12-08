// The stats page. Reads GoatCounter's public per-path counters (https://www.goatcounter.com/help/visitor-counter):
// GET https://<code>.goatcounter.com/counter/<path>.json?start=<date|week|month|year> → {"count":"1,234"}; 404 = none yet.
// They need "Allow adding visitor counts on your website" switched on in the GoatCounter site settings, and the
// answers are cached there for up to four hours. No key is involved. stats.html?demo shows made-up numbers.
import { GOAT, PAGE, STATS_PAGE, EVENTS, base, countPage } from './visits.js';

const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const fmt = n => n === null ? '–' : n.toLocaleString();
const DAYS = 14;
const demo = new URLSearchParams(location.search).has('demo');
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// one counter; null when it could not be read
let failed = 0;
async function count(path, start) {
  if (demo) return fake(path, start);
  const url = `${base()}/counter/${encodeURIComponent(path)}.json${start ? '?start=' + encodeURIComponent(start) : ''}`;
  try {
    const r = await fetch(url);
    if (r.status === 404) return 0; // nothing counted for this path yet
    if (!r.ok) throw new Error(r.status);
    const n = parseInt(String((await r.json()).count).replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? n : 0;
  } catch { failed++; return null; }
}
// made-up numbers for ?demo, stable for a given path
function fake(path, start) {
  let h = 7; for (const c of path) h = (h * 31 + c.charCodeAt(0)) % 9973;
  const perDay = path === PAGE ? 40 : 3 + h % 20;
  const days = !start ? 200 : start === 'week' ? 7 : start === 'month' ? 30 : Math.round((Date.now() - new Date(start + 'T00:00')) / 864e5) + 1;
  let n = 0; for (let i = 0; i < days; i++) n += Math.round(perDay * (0.6 + ((h + i * 37) % 80) / 100));
  return n;
}
// a few requests at a time, in order
async function all(jobs, width = 4) {
  const out = Array(jobs.length); let i = 0;
  await Promise.all(Array.from({ length: width }, async () => { while (i < jobs.length) { const k = i++; out[k] = await jobs[k](); } }));
  return out;
}

async function draw() {
  $('stats').hidden = false;
  // "since day d" for each of the last 14 days; a day's visits are the difference between neighbours
  const since = await all(Array.from({ length: DAYS }, (_, k) => () => count(PAGE, ymd(daysAgo(DAYS - 1 - k)))));
  const [month, total] = await all([() => count(PAGE, 'month'), () => count(PAGE)]);
  const week = since[DAYS - 7], today = since[DAYS - 1];

  const tiles = $('tiles'); tiles.textContent = '';
  for (const [n, label] of [[today, 'today'], [week, 'last 7 days'], [month, 'last 30 days'], [total, 'all time']]) {
    const t = el('div', undefined, 'tile'); t.append(el('b', fmt(n)), el('span', 'visits ' + label)); tiles.append(t);
  }

  const daily = since.map((v, k) => v === null || (k < DAYS - 1 && since[k + 1] === null) ? null : Math.max(0, v - (k < DAYS - 1 ? since[k + 1] : 0)));
  const top = Math.max(1, ...daily.map(v => v || 0));
  const chart = $('chart'); chart.textContent = '';
  daily.forEach((v, k) => {
    const d = daysAgo(DAYS - 1 - k), bar = el('div', undefined, 'bar'), fill = el('i');
    fill.style.height = `${Math.round((v || 0) / top * 100)}%`;
    bar.title = `${d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: ${fmt(v)}`;
    bar.append(el('u', fmt(v)), fill, el('em', `${d.getMonth() + 1}/${d.getDate()}`)); chart.append(bar);
  });

  const rows = await all([...EVENTS, [STATS_PAGE, 'Looked at this page']].map(([path, label]) => async () =>
    [label, ...(await all([() => count(path, 'week'), () => count(path, 'month'), () => count(path)], 3))]));
  const table = $('events'); table.textContent = '';
  const head = el('tr'); for (const h of ['', '7 days', '30 days', 'All time']) head.append(el('th', h)); table.append(head);
  for (const [label, ...ns] of rows) { const tr = el('tr'); tr.append(el('td', label), ...ns.map(n => el('td', fmt(n)))); table.append(tr); }

  $('foot').textContent = demo ? 'Sample numbers, not real visits.'
    : 'Counted with GoatCounter: no cookies, and nothing that identifies a visitor. Each action is counted at most once a visit. ' +
      'Numbers can be up to four hours behind.' + (failed ? ` ${failed} of the counters could not be read just now.` : '');
  if (!demo && total === null) say('The counters could not be read.', ['Check that “Allow adding visitor counts on your website” is switched on in the GoatCounter site settings.']);
}

function say(text, steps) {
  const m = $('msg'); m.hidden = false; m.textContent = '';
  m.append(el('div', text));
  if (steps) { const ol = el('ol'); for (const s of steps) ol.append(el('li', s)); m.append(ol); }
}

if (demo) { say('This is a preview with sample numbers.'); draw(); }
else if (!GOAT) say('Visit counting is not switched on yet.', [
  'Make a free site at goatcounter.com and choose a code.',
  'In its settings, switch on “Allow adding visitor counts on your website”.',
  'Put the code in GOAT at the top of js/visits.js.',
]);
else { countPage(STATS_PAGE); draw(); }
