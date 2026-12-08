// Visit counting through GoatCounter (https://www.goatcounter.com), a cookie-free counter.
// No third-party script is loaded: each count is one small request made here, carrying only a fixed page or event
// name, the page title, the referring site's host name and the screen width. The address bar's query string
// (which can hold a room code) is never sent. Nothing is counted on localhost, inside a frame, or for a browser
// that asks not to be tracked.

export const GOAT = 'mega-cv'; // the GoatCounter site code: "abc" for https://abc.goatcounter.com. Empty = counting is off.

export const PAGE = '/';            // the synth itself
export const STATS_PAGE = '/stats'; // the stats page
// things people do in the synth, counted at most once per visit each
export const EVENTS = [
  ['start', 'Started the synth'],
  ['preset', 'Loaded a preset'],
  ['assistant', 'Opened the assistant'],
  ['immersive', 'Went immersive'],
  ['record', 'Recorded video'],
  ['hands-room', 'Joined an Invisible Hands room'],
  ['live-page', 'Showed a live web page'],
];

export const base = () => GOAT ? `https://${GOAT}.goatcounter.com` : '';

function allowed() {
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(GOAT)) return false;
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return false;
  if (/(^localhost$|\.localhost$|^127\.|^10\.|^192\.168\.|^0\.0\.0\.0$|^\[::1\]$)/.test(location.hostname) || location.protocol === 'file:') return false;
  try { if (window.top !== window) return false; } catch { return false; }
  return document.visibilityState !== 'prerender';
}

function send(path, title, event) {
  if (!allowed()) return;
  let ref = '';
  try { const u = new URL(document.referrer); if (u.host !== location.host) ref = u.host; } catch { }
  const q = new URLSearchParams({ p: path, t: title, r: ref, s: String(screen.width || 0), rnd: Math.random().toString(36).slice(2, 7) });
  if (event) q.set('e', 'true');
  const url = `${base()}/count?${q}`;
  try { if (navigator.sendBeacon?.(url)) return; } catch { }
  new Image().src = url;
}

const done = new Set();
export function countPage(path = PAGE) { if (!done.has(path)) { done.add(path); send(path, document.title, false); } }
export function countEvent(name) {
  const ev = EVENTS.find(e => e[0] === name);
  if (!ev || done.has(name)) return;
  done.add(name); send(name, ev[1], true);
}
