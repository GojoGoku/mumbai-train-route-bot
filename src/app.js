import {
  ALL_STATIONS,
  LNAME,
  formatRouteShareText,
  processQuery
} from './engine.js';

const STORAGE_KEY = 'mumbai-train-bot:v1';

const $ = (id) => document.getElementById(id);
const log = $('log');
const form = $('form');
const q = $('q');
const netBadge = $('netBadge');
const themeBtn = $('themeBtn');
const installBtn = $('installBtn');
const clearAlertsBtn = $('clearAlertsBtn');
const stnFilter = $('stnFilter');

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const saved = loadPersisted() || {};
let state = {
  blocks: Array.isArray(saved.blocks) ? saved.blocks : [],
  delays: Array.isArray(saved.delays) ? saved.delays : []
};
let themeMode = saved.theme || 'auto'; // 'auto' | 'light' | 'dark'
let deferredInstallPrompt = null;

if (saved.settings) {
  if (saved.settings.day) $('dayType').value = saved.settings.day;
  if (saved.settings.access != null) $('access').value = saved.settings.access;
  if (saved.settings.egress != null) $('egress').value = saved.settings.egress;
}

function saveAll() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        blocks: state.blocks,
        delays: state.delays,
        theme: themeMode,
        settings: settings()
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function applyTheme() {
  if (themeMode === 'auto') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', themeMode);
  }
  const label = themeMode[0].toUpperCase() + themeMode.slice(1);
  themeBtn.textContent = `Theme: ${label}`;
}

themeBtn.addEventListener('click', () => {
  const order = ['auto', 'light', 'dark'];
  themeMode = order[(order.indexOf(themeMode) + 1) % order.length];
  applyTheme();
  saveAll();
});
applyTheme();

function h(tag, attrs, kids) {
  const el = document.createElement(tag);
  for (const k in (attrs || {})) {
    if (k === 'class') el.className = attrs[k];
    else if (k === 'text') el.textContent = attrs[k];
    else el.setAttribute(k, attrs[k]);
  }
  (kids || []).forEach((c) => {
    if (c != null) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return el;
}

function scrollLog() {
  log.scrollTop = log.scrollHeight;
}

function userMsg(t) {
  log.appendChild(h('div', { class: 'msg user', text: t }));
  scrollLog();
}

function botMsg(nodes) {
  const m = h('div', { class: 'msg bot' }, nodes);
  log.appendChild(m);
  scrollLog();
  return m;
}

function bubble(text, cls) {
  const parts = Array.isArray(text) ? text : [text];
  return h('div', { class: 'bubble' + (cls ? ' ' + cls : '') }, parts.map((p) => h('p', { text: p })));
}

function examples(list) {
  return h(
    'div',
    { class: 'chips' },
    list.map((t) => {
      const b = h('button', { class: 'ex', type: 'button', text: t });
      b.addEventListener('click', () => submit(t));
      return b;
    })
  );
}

function settings() {
  return {
    day: $('dayType').value,
    access: Math.max(0, +$('access').value || 0),
    egress: Math.max(0, +$('egress').value || 0)
  };
}

function renderAlerts() {
  const box = $('alerts');
  box.textContent = '';
  const n = state.blocks.length + state.delays.length;
  $('alertsTitle').textContent = `Today's megablocks and delays (${n})`;
  clearAlertsBtn.hidden = n === 0;

  if (!n) {
    box.appendChild(
      h('div', {
        class: 'empty',
        text: 'None added. Type, for example: megablock on harbour line between Kurla and Vashi'
      })
    );
  }

  state.blocks.forEach((b, i) => {
    const x = h('button', { type: 'button', 'aria-label': 'Remove megablock', text: '×' });
    x.addEventListener('click', () => {
      state.blocks.splice(i, 1);
      saveAll();
      renderAlerts();
    });
    box.appendChild(
      h('div', { class: 'alert' }, [
        h('span', { text: `Block: ${LNAME[b.line]}, ${b.a} to ${b.b} (no trains)` }),
        x
      ])
    );
  });

  state.delays.forEach((d, i) => {
    const x = h('button', { type: 'button', 'aria-label': 'Remove delay', text: '×' });
    x.addEventListener('click', () => {
      state.delays.splice(i, 1);
      saveAll();
      renderAlerts();
    });
    box.appendChild(
      h('div', { class: 'alert delay' }, [
        h('span', { text: `Delay: ${LNAME[d.line]} +${d.mins} min` }),
        x
      ])
    );
  });
}

clearAlertsBtn.addEventListener('click', () => {
  state = { blocks: [], delays: [] };
  saveAll();
  renderAlerts();
  botMsg([bubble('Cleared all megablocks and delays.')]);
});

function renderStations(filterText = '') {
  const box = $('stn');
  box.textContent = '';
  const term = filterText.trim().toLowerCase();
  const list = ALL_STATIONS
    .slice()
    .sort()
    .filter((s) => !term || s.toLowerCase().includes(term));

  if (!list.length) {
    box.appendChild(h('span', { class: 'empty', text: 'No matching stations.' }));
    return;
  }

  list.forEach((name) => {
    const btn = h('button', {
      type: 'button',
      class: 'stn-chip',
      text: name,
      title: `Insert ${name}`
    });
    btn.addEventListener('click', () => {
      const cur = q.value.trim();
      q.value = cur ? `${cur} to ${name}` : `${name} to `;
      q.focus();
    });
    box.appendChild(btn);
  });
}

stnFilter.addEventListener('input', () => renderStations(stnFilter.value));

['dayType', 'access', 'egress'].forEach((id) => {
  $(id).addEventListener('change', saveAll);
});

async function shareRoute(btn, opt, res) {
  const meta = opt.leaveByFormatted
    ? { leaveByText: `Leave by ${opt.leaveByFormatted} to reach ${res.to} by ${res.deadlineFormatted}` }
    : null;
  const text = formatRouteShareText(opt, res.from, res.to, meta);

  if (navigator.share) {
    try {
      await navigator.share({ title: `${res.from} to ${res.to} Train Route`, text });
      return;
    } catch {
      // Fall back to clipboard if share dismissed or unsupported
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 1500);
  } catch {
    btn.textContent = 'Copy unavailable';
  }
}

function renderResult(res) {
  state = res.nextState;
  saveAll();
  renderAlerts();

  if (res.kind === 'block' || res.kind === 'delay') {
    $('alertsBox').open = true;
  }

  if (res.kind === 'route') {
    const out = [bubble(res.intro, res.late ? 'warn' : '')];
    const cards = h('div', { class: 'options' });

    res.options.forEach((o, i) => {
      const pills = [];
      if (i === 0) pills.push(h('span', { class: 'pill rec', text: 'Option 1 · Safest' }));
      else pills.push(h('span', { class: 'pill', text: `Option ${i + 1} · Backup` }));

      if (o.isFastest && i !== 0) pills.push(h('span', { class: 'pill fast', text: 'Fastest if all goes well' }));
      if (o.isFastest && i === 0) pills.push(h('span', { class: 'pill fast', text: 'Also fastest' }));

      const head = h('div', { class: 'opt-head' }, [
        h('div', { class: 'chips' }, pills),
        h('div', { class: 'big' }, [
          `${Math.round(o.typical)} min`,
          h('small', { text: `typical, worst ${Math.round(o.worst)}` })
        ])
      ]);

      const steps = h('ul', { class: 'steps' });
      o.legs.forEach((l, k) => {
        const waitText =
          (k === 0 ? `Wait for a train at ${l.from}` : `Change at ${l.from}: walk about ${l.walk} min, wait`) +
          ` about ${Math.round(l.wait)} min` +
          (l.delay ? `, plus ${l.delay} min delay` : '');
        steps.appendChild(h('li', { class: 'step change' }, [waitText]));
        steps.appendChild(
          h('li', { class: 'step' }, [
            h('span', { class: `lc lc-${l.line}`, text: LNAME[l.line] }),
            h('span', { text: `${l.from} to ${l.to}` }),
            h('span', { class: 'meta', text: `${Math.round(l.ride)} min, ${l.stops} stops` })
          ])
        );
      });

      const kids = [head];
      if (res.hasDeadline) {
        kids.push(
          h('div', {
            class: 'leave' + (o.isLate ? ' late' : ''),
            text: `Leave by ${o.leaveByFormatted}${o.isLate ? ' (already past)' : ''}`
          })
        );
      } else {
        kids.push(
          h('div', { class: 'nums' }, [
            h('span', {}, [`Reach ${o.legs[o.legs.length - 1].to} station: `, h('b', { text: o.arriveTypicalFormatted })]),
            h('span', {}, ['worst case: ', h('b', { text: o.arriveWorstFormatted })])
          ])
        );
      }

      kids.push(steps);

      const shareBtn = h('button', { class: 'share-btn', type: 'button', text: 'Share / Copy' });
      shareBtn.addEventListener('click', () => shareRoute(shareBtn, o, res));
      kids.push(
        h('div', { class: 'nums' }, [
          h('span', {}, ['Changes: ', h('b', { text: String(o.transfers) })]),
          shareBtn
        ])
      );

      if (o.flags.length) {
        kids.push(h('ul', { class: 'flags' }, o.flags.map((f) => h('li', { text: f }))));
      }

      cards.appendChild(h('div', { class: 'opt' + (i === 0 ? ' rec' : '') }, kids));
    });

    out.push(cards);
    out.push(
      h('div', { class: 'links' }, [
        h('a', { href: res.links.transit, target: '_blank', rel: 'noopener noreferrer', text: 'Check live trains in Google Maps' }),
        h('a', { href: res.links.driving, target: '_blank', rel: 'noopener noreferrer', text: 'Check cab time and traffic in Google Maps' })
      ])
    );
    out.push(
      bubble('Tell me about any megablock or delay and I will plan again. Example: megablock on harbour line between Kurla and Vashi')
    );
    botMsg(out);
    return;
  }

  const nodes = [bubble(res.messages, res.severity || '')];
  if (res.links) {
    nodes.push(
      h('div', { class: 'links' }, [
        h('a', { href: res.links.driving, target: '_blank', rel: 'noopener noreferrer', text: 'Check cab time and traffic in Google Maps' }),
        h('a', { href: res.links.transit, target: '_blank', rel: 'noopener noreferrer', text: 'Check live trains in Google Maps' })
      ])
    );
  }
  if (res.examples) nodes.push(examples(res.examples));
  botMsg(nodes);
}

function submit(text) {
  const clean = (text || '').trim();
  if (!clean) return;
  userMsg(clean);
  q.value = '';
  try {
    const res = processQuery(clean, state, settings(), new Date());
    renderResult(res);
  } catch {
    botMsg([bubble('Something went wrong reading that. Try rephrasing, for example: Bandra to Panvel, bus at 10 am', 'bad')]);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  submit(q.value);
});

// PWA install prompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.hidden = true;
});

window.addEventListener('appinstalled', () => {
  installBtn.hidden = true;
  deferredInstallPrompt = null;
});

// Offline status indicator + Service Worker
function updateNetworkBadge() {
  if (navigator.onLine) {
    netBadge.textContent = 'Offline ready';
    netBadge.classList.remove('offline');
  } else {
    netBadge.textContent = 'Offline mode';
    netBadge.classList.add('offline');
  }
}
window.addEventListener('online', updateNetworkBadge);
window.addEventListener('offline', updateNetworkBadge);
updateNetworkBadge();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Init UI
renderStations();
renderAlerts();
if (window.innerWidth >= 860) {
  $('alertsBox').open = true;
  $('setBox').open = true;
}

const initialQuery = new URLSearchParams(location.search).get('q');
renderResult(processQuery('help', state, settings(), new Date()));
if (initialQuery) submit(initialQuery);
