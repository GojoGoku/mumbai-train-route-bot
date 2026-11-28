import { LNAME, formatRouteShareText, processQuery } from '../src/engine.js';

const WIDGET_CSS = `
:host {
  --tb-bg: #f4f1ea;
  --tb-surface: #ffffff;
  --tb-ink: #17212b;
  --tb-muted: #5d6a76;
  --tb-line: #ddd7ca;
  --tb-accent: #0b5cad;
  --tb-accent-ink: #ffffff;
  --tb-warn: #a15c00;
  --tb-warn-bg: #fff2d9;
  --tb-bad: #b3261e;
  --tb-bad-bg: #fde8e6;
  --tb-good: #1b7a43;
  --tb-good-bg: #e2f4e8;
  font-family: 'Public Sans', 'Segoe UI', system-ui, sans-serif;
  font-size: 14px;
  line-height: 1.45;
  color: var(--tb-ink);
}
:host([theme="dark"]) {
  --tb-bg: #12171d;
  --tb-surface: #1b232b;
  --tb-ink: #e8edf2;
  --tb-muted: #9aa8b5;
  --tb-line: #2f3a45;
  --tb-accent: #5aa7f2;
  --tb-accent-ink: #0c1620;
  --tb-warn: #f0b24b;
  --tb-warn-bg: #3a2c10;
  --tb-bad: #f28b82;
  --tb-bad-bg: #3d1d1b;
  --tb-good: #6fd09a;
  --tb-good-bg: #16301f;
}
* { box-sizing: border-box; }
.fab {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 2147483000;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--tb-accent);
  color: var(--tb-accent-ink);
  border: 0;
  border-radius: 999px;
  padding: 12px 18px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(11, 92, 173, 0.35);
}
.fab[hidden] { display: none; }
:host([position="bottom-left"]) .fab { right: auto; left: 20px; }
.panel {
  display: flex;
  flex-direction: column;
  background: var(--tb-bg);
  color: var(--tb-ink);
  border: 1px solid var(--tb-line);
  border-radius: 16px;
  overflow: hidden;
  height: 520px;
  width: 100%;
}
.panel.floating {
  position: fixed;
  bottom: 78px;
  right: 20px;
  width: min(410px, calc(100vw - 24px));
  height: min(580px, calc(100vh - 104px));
  z-index: 2147483000;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.22);
}
:host([position="bottom-left"]) .panel.floating { right: auto; left: 20px; }
.panel[hidden] { display: none; }
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  background: var(--tb-accent);
  color: var(--tb-accent-ink);
}
.head-title { font-weight: 700; font-size: 15px; }
.head-sub { font-size: 11px; opacity: 0.88; }
.head-btns { display: flex; gap: 6px; align-items: center; }
.icon-btn {
  background: rgba(255, 255, 255, 0.16);
  color: inherit;
  border: 0;
  border-radius: 8px;
  padding: 4px 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.alerts-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 7px 12px;
  background: var(--tb-surface);
  border-bottom: 1px solid var(--tb-line);
  font-size: 12px;
}
.alerts-bar[hidden] { display: none; }
.alert-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--tb-bad-bg);
}
.alert-chip.delay { background: var(--tb-warn-bg); }
.alert-chip button {
  background: none;
  border: 0;
  padding: 0 2px;
  cursor: pointer;
  color: inherit;
  font-weight: 700;
}
.log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.msg-user {
  align-self: flex-end;
  background: var(--tb-accent);
  color: var(--tb-accent-ink);
  padding: 7px 11px;
  border-radius: 12px 12px 3px 12px;
  max-width: 85%;
  overflow-wrap: anywhere;
}
.msg-bot {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.bubble {
  background: var(--tb-surface);
  border: 1px solid var(--tb-line);
  border-radius: 12px 12px 12px 3px;
  padding: 9px 12px;
}
.bubble p { margin: 0 0 5px; }
.bubble p:last-child { margin: 0; }
.bubble.warn { background: var(--tb-warn-bg); border-color: var(--tb-warn); }
.bubble.bad { background: var(--tb-bad-bg); border-color: var(--tb-bad); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  background: var(--tb-surface);
  border: 1px solid var(--tb-line);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
  color: var(--tb-ink);
}
.chip:hover { border-color: var(--tb-accent); }
.opt {
  background: var(--tb-surface);
  border: 1px solid var(--tb-line);
  border-radius: 10px;
  padding: 10px 11px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.opt.rec { border: 2px solid var(--tb-accent); }
.opt-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap; }
.pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--tb-line);
}
.pill.rec { background: var(--tb-accent); color: var(--tb-accent-ink); }
.leave {
  background: var(--tb-good-bg);
  border-radius: 7px;
  padding: 5px 8px;
  font-weight: 600;
  font-size: 13px;
}
.leave.late { background: var(--tb-bad-bg); }
.steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
.step-note { color: var(--tb-muted); font-size: 12px; }
.lc {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  padding: 1px 6px;
  border-radius: 5px;
  margin-right: 5px;
}
.lc-W { background: #1f6fd1; }
.lc-C { background: #c4352b; }
.lc-H, .lc-HB { background: #178a6b; }
.lc-TH { background: #7b4fb8; }
.opt-foot { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--tb-muted); }
.copy-btn {
  background: var(--tb-bg);
  border: 1px solid var(--tb-line);
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 11px;
  cursor: pointer;
  color: var(--tb-ink);
}
.composer {
  display: flex;
  gap: 6px;
  padding: 10px;
  background: var(--tb-surface);
  border-top: 1px solid var(--tb-line);
}
.composer input {
  flex: 1;
  min-width: 0;
  background: var(--tb-bg);
  color: var(--tb-ink);
  border: 1px solid var(--tb-line);
  border-radius: 9px;
  padding: 9px 11px;
  font: inherit;
}
.composer button {
  background: var(--tb-accent);
  color: var(--tb-accent-ink);
  border: 0;
  border-radius: 9px;
  padding: 0 14px;
  font-weight: 600;
  cursor: pointer;
}
`;

export class MumbaiTrainBotElement extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'subtitle', 'powered-by', 'mode', 'theme', 'accent', 'access-mins', 'egress-mins', 'api-url', 'api-key', 'alerts-url'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._state = { blocks: [], delays: [] };
    this._open = false;
    this._initialized = false;
  }

  connectedCallback() {
    if (!this._initialized) {
      this._renderShell();
      this._initialized = true;
      const defaultQuery = this.getAttribute('default-query');
      this._renderResult(processQuery('help', this._state, this._settings(), new Date()));
      this._loadAlertsFeed();
      if (defaultQuery) this.ask(defaultQuery);
    }
    this._syncProps();
  }

  async _loadAlertsFeed() {
    const feedUrl = this.getAttribute('alerts-url');
    if (!feedUrl) return;
    try {
      const resp = await fetch(feedUrl);
      if (!resp.ok) return;
      const data = await resp.json();
      if (Array.isArray(data.blocks)) this._state.blocks.push(...data.blocks);
      if (Array.isArray(data.delays)) this._state.delays.push(...data.delays);
      this._renderAlerts();
    } catch {
      // Ignore unreachable optional feed
    }
  }

  attributeChangedCallback() {
    if (this._initialized) this._syncProps();
  }

  _settings() {
    return {
      day: this.getAttribute('day') || 'auto',
      access: Number(this.getAttribute('access-mins') ?? 15) || 0,
      egress: Number(this.getAttribute('egress-mins') ?? 15) || 0
    };
  }

  _syncProps() {
    const mode = this.getAttribute('mode') === 'inline' ? 'inline' : 'floating';
    const title = this.getAttribute('title') || 'Train Route Bot';
    const poweredBy = this.getAttribute('powered-by');
    const subtitle = this.getAttribute('subtitle') || (poweredBy === 'none' ? '' : (poweredBy || 'Mumbai Suburban · Megablock & Delay Aware'));
    const accent = this.getAttribute('accent');
    if (accent) this.style.setProperty('--tb-accent', accent);

    const titleEl = this.shadowRoot.querySelector('.head-title');
    if (titleEl) titleEl.textContent = title;
    const subEl = this.shadowRoot.querySelector('.head-sub');
    if (subEl) {
      subEl.textContent = subtitle;
      subEl.hidden = !subtitle;
    }

    const panel = this.shadowRoot.querySelector('.panel');
    const fab = this.shadowRoot.querySelector('.fab');
    const closeBtn = this.shadowRoot.querySelector('[data-close]');
    if (mode === 'inline') {
      panel.classList.remove('floating');
      panel.hidden = false;
      fab.hidden = true;
      closeBtn.hidden = true;
    } else {
      panel.classList.add('floating');
      panel.hidden = !this._open;
      fab.hidden = false;
      closeBtn.hidden = false;
    }
  }

  _renderShell() {
    const root = this.shadowRoot;
    root.innerHTML = `
      <style>${WIDGET_CSS}</style>
      <button class="fab" type="button" aria-label="Open train route bot">🚆 Route Bot</button>
      <section class="panel" aria-label="Mumbai Train Route Bot">
        <div class="head">
          <div>
            <div class="head-title">Train Route Bot</div>
            <div class="head-sub">Mumbai Suburban · Megablock &amp; Delay Aware</div>
          </div>
          <div class="head-btns">
            <button class="icon-btn" type="button" data-clear>Clear</button>
            <button class="icon-btn" type="button" data-close aria-label="Close">✕</button>
          </div>
        </div>
        <div class="alerts-bar" hidden></div>
        <div class="log" aria-live="polite"></div>
        <form class="composer" autocomplete="off">
          <input type="text" placeholder="e.g. Bandra to Panvel, bus at 10 am" aria-label="Ask train bot">
          <button type="submit">Send</button>
        </form>
      </section>
    `;

    const fab = root.querySelector('.fab');
    const closeBtn = root.querySelector('[data-close]');
    const clearBtn = root.querySelector('[data-clear]');
    const form = root.querySelector('form');
    const input = root.querySelector('input');

    fab.addEventListener('click', () => {
      this._open = !this._open;
      this._syncProps();
      if (this._open) input.focus();
    });
    closeBtn.addEventListener('click', () => {
      this._open = false;
      this._syncProps();
    });
    clearBtn.addEventListener('click', () => this.ask('clear'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      this.ask(val);
    });
  }

  async ask(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const log = this.shadowRoot.querySelector('.log');
    const u = document.createElement('div');
    u.className = 'msg-user';
    u.textContent = clean;
    log.appendChild(u);

    const apiUrl = this.getAttribute('api-url');
    let res;
    if (apiUrl) {
      try {
        const headers = { 'Content-Type': 'application/json' };
        const apiKey = this.getAttribute('api-key');
        if (apiKey) headers['X-API-Key'] = apiKey;
        const resp = await fetch(apiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            query: clean,
            blocks: this._state.blocks,
            delays: this._state.delays,
            settings: this._settings()
          })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          res = {
            kind: 'apiError',
            nextState: this._state,
            severity: 'bad',
            messages: [data.error || `API request failed (${resp.status}).`]
          };
        } else {
          res = data;
        }
      } catch {
        res = {
          kind: 'apiError',
          nextState: this._state,
          severity: 'bad',
          messages: ['Unable to reach the hosted route API right now.']
        };
      }
    } else {
      res = processQuery(clean, this._state, this._settings(), new Date());
    }

    this._renderResult(res);

    if (res.kind === 'route') {
      this.dispatchEvent(
        new CustomEvent('route-planned', {
          bubbles: true,
          composed: true,
          detail: {
            from: res.from,
            to: res.to,
            dayLabel: res.dayLabel,
            options: res.options
          }
        })
      );
    }
  }

  _renderAlerts() {
    const bar = this.shadowRoot.querySelector('.alerts-bar');
    bar.textContent = '';
    const total = this._state.blocks.length + this._state.delays.length;
    bar.hidden = total === 0;
    if (!total) return;

    this._state.blocks.forEach((b, i) => {
      const chip = document.createElement('span');
      chip.className = 'alert-chip';
      chip.textContent = `Block: ${LNAME[b.line]} ${b.a}–${b.b}`;
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '×';
      x.addEventListener('click', () => {
        this._state.blocks.splice(i, 1);
        this._renderAlerts();
      });
      chip.appendChild(x);
      bar.appendChild(chip);
    });

    this._state.delays.forEach((d, i) => {
      const chip = document.createElement('span');
      chip.className = 'alert-chip delay';
      chip.textContent = `Delay: ${LNAME[d.line]} +${d.mins}m`;
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '×';
      x.addEventListener('click', () => {
        this._state.delays.splice(i, 1);
        this._renderAlerts();
      });
      chip.appendChild(x);
      bar.appendChild(chip);
    });
  }

  _renderResult(res) {
    this._state = res.nextState;
    this._renderAlerts();
    const log = this.shadowRoot.querySelector('.log');
    const wrap = document.createElement('div');
    wrap.className = 'msg-bot';

    const makeBubble = (lines, severity) => {
      const b = document.createElement('div');
      b.className = 'bubble' + (severity ? ' ' + severity : '');
      lines.forEach((line) => {
        const p = document.createElement('p');
        p.textContent = line;
        b.appendChild(p);
      });
      return b;
    };

    if (res.kind === 'route') {
      wrap.appendChild(makeBubble(res.intro, res.late ? 'warn' : ''));
      res.options.slice(0, 2).forEach((o, idx) => {
        const card = document.createElement('div');
        card.className = 'opt' + (idx === 0 ? ' rec' : '');

        const top = document.createElement('div');
        top.className = 'opt-top';
        const pill = document.createElement('span');
        pill.className = 'pill' + (idx === 0 ? ' rec' : '');
        pill.textContent = idx === 0 ? 'Option 1 · Safest' : `Option ${idx + 1} · Backup`;
        const dur = document.createElement('strong');
        dur.textContent = `${Math.round(o.typical)} min (worst ${Math.round(o.worst)})`;
        top.append(pill, dur);
        card.appendChild(top);

        if (res.hasDeadline) {
          const lv = document.createElement('div');
          lv.className = 'leave' + (o.isLate ? ' late' : '');
          lv.textContent = `Leave by ${o.leaveByFormatted}${o.isLate ? ' (already past)' : ''}`;
          card.appendChild(lv);
        }

        const steps = document.createElement('ul');
        steps.className = 'steps';
        o.legs.forEach((l, k) => {
          const note = document.createElement('li');
          note.className = 'step-note';
          note.textContent =
            (k === 0 ? `Wait at ${l.from}` : `Change at ${l.from} (walk ${l.walk}m, wait ${Math.round(l.wait)}m)`) +
            (l.delay ? ` +${l.delay}m delay` : '');
          const ride = document.createElement('li');
          const badge = document.createElement('span');
          badge.className = `lc lc-${l.line}`;
          badge.textContent = LNAME[l.line];
          ride.append(badge, document.createTextNode(`${l.from} → ${l.to} (${Math.round(l.ride)} min)`));
          steps.append(note, ride);
        });
        card.appendChild(steps);

        const foot = document.createElement('div');
        foot.className = 'opt-foot';
        foot.appendChild(document.createTextNode(`Changes: ${o.transfers}`));
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'copy-btn';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(formatRouteShareText(o, res.from, res.to));
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
          } catch {
            copyBtn.textContent = 'Failed';
          }
        });
        foot.appendChild(copyBtn);
        card.appendChild(foot);
        wrap.appendChild(card);
      });
    } else {
      wrap.appendChild(makeBubble(res.messages, res.severity));
      if (res.examples) {
        const chips = document.createElement('div');
        chips.className = 'chips';
        res.examples.forEach((ex) => {
          const c = document.createElement('button');
          c.type = 'button';
          c.className = 'chip';
          c.textContent = ex;
          c.addEventListener('click', () => this.ask(ex));
          chips.appendChild(c);
        });
        wrap.appendChild(chips);
      }
    }

    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }
}

if (!customElements.get('mumbai-train-bot')) {
  customElements.define('mumbai-train-bot', MumbaiTrainBotElement);
}

export function mountTrainBot(options = {}) {
  const target = options.container
    ? typeof options.container === 'string'
      ? document.querySelector(options.container)
      : options.container
    : document.body;
  const el = document.createElement('mumbai-train-bot');
  if (options.mode) el.setAttribute('mode', options.mode);
  if (options.title) el.setAttribute('title', options.title);
  if (options.theme) el.setAttribute('theme', options.theme);
  if (options.accent) el.setAttribute('accent', options.accent);
  if (options.position) el.setAttribute('position', options.position);
  if (options.defaultQuery) el.setAttribute('default-query', options.defaultQuery);
  target.appendChild(el);
  return el;
}

if (typeof window !== 'undefined') {
  window.MumbaiTrainBot = { mount: mountTrainBot };
}
