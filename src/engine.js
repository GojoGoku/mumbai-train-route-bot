// ===== MUMBAI LOCAL TRAIN PLANNER ENGINE (shared across PWA, Widget, and API) =====

export const LINES = {
  W: {
    name: 'Western',
    short: 'Western',
    stations: [
      ['Churchgate', 0], ['Marine Lines', 2], ['Charni Road', 4], ['Grant Road', 7],
      ['Mumbai Central', 10], ['Mahalaxmi', 12], ['Lower Parel', 14], ['Prabhadevi', 16],
      ['Dadar', 19], ['Matunga Road', 21], ['Mahim', 23], ['Bandra', 26], ['Khar Road', 29],
      ['Santacruz', 31], ['Vile Parle', 34], ['Andheri', 37], ['Jogeshwari', 40],
      ['Ram Mandir', 42], ['Goregaon', 45], ['Malad', 49], ['Kandivali', 52],
      ['Borivali', 55], ['Dahisar', 59], ['Mira Road', 63], ['Bhayandar', 66],
      ['Naigaon', 70], ['Vasai Road', 75], ['Nalasopara', 80], ['Virar', 85]
    ]
  },
  C: {
    name: 'Central (main line)',
    short: 'Central',
    stations: [
      ['CSMT', 0], ['Masjid', 3], ['Sandhurst Road', 6], ['Byculla', 10],
      ['Chinchpokli', 13], ['Currey Road', 15], ['Parel', 17], ['Dadar', 20],
      ['Matunga', 23], ['Sion', 26], ['Kurla', 32], ['Vidyavihar', 35],
      ['Ghatkopar', 38], ['Vikhroli', 42], ['Kanjurmarg', 45], ['Bhandup', 48],
      ['Nahur', 51], ['Mulund', 54], ['Thane', 59], ['Kalva', 63], ['Mumbra', 67],
      ['Diva', 71], ['Kopar', 74], ['Dombivli', 78], ['Thakurli', 82], ['Kalyan', 88]
    ]
  },
  H: {
    name: 'Harbour (CSMT to Panvel)',
    short: 'Harbour',
    stations: [
      ['CSMT', 0], ['Masjid', 3], ['Sandhurst Road', 6], ['Dockyard Road', 9],
      ['Reay Road', 11], ['Cotton Green', 14], ['Sewri', 17], ['Wadala Road', 20],
      ['GTB Nagar', 24], ['Chunabhatti', 28], ['Kurla', 32], ['Tilak Nagar', 35],
      ['Chembur', 38], ['Govandi', 41], ['Mankhurd', 44], ['Vashi', 52],
      ['Sanpada', 55], ['Juinagar', 58], ['Nerul', 61], ['Seawoods-Darave', 65],
      ['CBD Belapur', 68], ['Kharghar', 73], ['Mansarovar', 76], ['Khandeshwar', 79],
      ['Panvel', 83]
    ]
  },
  HB: {
    name: 'Harbour (Bandra branch)',
    short: 'Harbour',
    stations: [
      ['Wadala Road', 0], ["King's Circle", 4], ['Mahim', 8], ['Bandra', 13]
    ]
  },
  TH: {
    name: 'Trans-Harbour (Thane to Juinagar)',
    short: 'Trans-Harbour',
    stations: [
      ['Thane', 0], ['Airoli', 12], ['Rabale', 15], ['Ghansoli', 18],
      ['Kopar Khairane', 21], ['Turbhe', 25], ['Juinagar', 29]
    ]
  }
};

export const LNAME = {
  W: 'Western',
  C: 'Central',
  H: 'Harbour',
  HB: 'Harbour',
  TH: 'Trans-Harbour',
  ALL: 'All lines'
};

// Minutes of walking between platforms / stations when changing trains
export const TRANSFER_WALK = {
  'Dadar': 5,
  'Mahim': 8,
  'Bandra': 5,
  'Kurla': 5,
  'Thane': 4,
  'Wadala Road': 4,
  'Juinagar': 4,
  'CSMT': 4,
  'Masjid': 4,
  'Sandhurst Road': 4
};

// Typical gap between trains, in minutes
export const HEADWAY = {
  peak:    { W: 4, C: 4,  H: 8,  HB: 8,  TH: 10 },
  offpeak: { W: 7, C: 7,  H: 12, HB: 12, TH: 12 },
  sunday:  { W: 8, C: 10, H: 15, HB: 15, TH: 15 }
};

export const ALIASES = {
  'cst': 'CSMT', 'csmt': 'CSMT', 'vt': 'CSMT', 'mumbai cst': 'CSMT', 'cstm': 'CSMT',
  'belapur': 'CBD Belapur', 'cbd belapur': 'CBD Belapur', 'cbd': 'CBD Belapur',
  'kings circle': "King's Circle", "king's circle": "King's Circle", 'king circle': "King's Circle",
  'seawoods': 'Seawoods-Darave', 'seawood': 'Seawoods-Darave', 'seawoods darave': 'Seawoods-Darave',
  'wadala': 'Wadala Road', 'bombay central': 'Mumbai Central',
  'nalla sopara': 'Nalasopara', 'nala sopara': 'Nalasopara', 'nalasopara': 'Nalasopara',
  'vasai': 'Vasai Road', 'mira road': 'Mira Road', 'lower parel': 'Lower Parel',
  'kopar khairane': 'Kopar Khairane', 'khairane': 'Kopar Khairane',
  'elphinstone': 'Prabhadevi', 'elphinstone road': 'Prabhadevi'
};

export const ALL_STATIONS = (() => {
  const s = new Set();
  Object.values(LINES).forEach((l) => l.stations.forEach((x) => s.add(x[0])));
  return [...s];
})();

const NAME_INDEX = (() => {
  const m = {};
  ALL_STATIONS.forEach((n) => { m[n.toLowerCase()] = n; });
  Object.keys(ALIASES).forEach((a) => { m[a] = ALIASES[a]; });
  return Object.keys(m)
    .sort((a, b) => b.length - a.length)
    .map((k) => ({ key: k, name: m[k] }));
})();

function escRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Find station names in free text, in order of appearance. */
export function findStations(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[^a-z0-9' \-]/g, ' ') + ' ';
  const hits = [];
  const taken = [];
  for (const { key, name } of NAME_INDEX) {
    const re = new RegExp('(?<![a-z0-9])' + escRegex(key) + '(?![a-z0-9])', 'g');
    let m;
    while ((m = re.exec(t))) {
      const a = m.index;
      const b = a + key.length;
      if (taken.some(([x, y]) => a < y && b > x)) continue;
      taken.push([a, b]);
      hits.push({ pos: a, name });
    }
  }
  hits.sort((x, y) => x.pos - y.pos);
  return hits.map((h) => h.name);
}

export function findLine(text) {
  const t = String(text || '').toLowerCase();
  if (/trans[\s-]?harbou?r/.test(t)) return 'TH';
  if (/harbou?r/.test(t)) return 'H';
  if (/western|\bwr\b/.test(t)) return 'W';
  if (/central|\bcr\b|main line|mainline/.test(t)) return 'C';
  return null;
}

export function lineKeysFor(key) {
  return key === 'H' ? ['H', 'HB'] : [key];
}

export function fmt(mins) {
  let m = Math.round(mins);
  m = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ':' + String(mm).padStart(2, '0') + ' ' + ap;
}

export function parseTime(text) {
  const t = String(text || '').toLowerCase();
  let m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)/);
  if (m) {
    let h = +m[1] % 12;
    const mi = m[2] ? +m[2] : 0;
    if (/^p/.test(m[3])) h += 12;
    return { mins: h * 60 + mi, guessed: false };
  }
  m = t.match(/\b(?:at|by|before|till|until|around)\s+(\d{1,2})(?::(\d{2}))?\b(?!\s*(?:min|hour|hr))/);
  if (m) {
    let h = +m[1];
    const mi = m[2] ? +m[2] : 0;
    if (h >= 1 && h <= 6) h += 12;
    return { mins: h * 60 + mi, guessed: true };
  }
  return null;
}

export function dayTypeFor(mins, isSunday) {
  if (isSunday) return 'sunday';
  const h = mins / 60;
  return (h >= 7 && h < 11) || (h >= 17 && h < 21) ? 'peak' : 'offpeak';
}

const NODES = (() => {
  const nodes = {};
  for (const [lk, L] of Object.entries(LINES)) {
    L.stations.forEach(([name, off], i) => {
      nodes[lk + ':' + name] = { line: lk, name, off, idx: i };
    });
  }
  return nodes;
})();

/** Shortest-path route search across suburban lines with blocks, delays, and transfers. */
export function plan(opts) {
  const head = HEADWAY[opts.dayType] || HEADWAY.offpeak;
  const blocks = opts.blocks || [];
  const delays = opts.delays || [];
  const banLines = new Set(opts.banLines || []);
  const banTransfers = new Set(opts.banTransfers || []);

  const delayFor = (lk) =>
    delays
      .filter((d) => d.line === 'ALL' || lineKeysFor(d.line).includes(lk))
      .reduce((s, d) => s + d.mins, 0);

  const edgeBlocked = (lk, i, j) => {
    const lo = Math.min(i, j);
    const hi = Math.max(i, j);
    for (const b of blocks) {
      if (!lineKeysFor(b.line).includes(lk)) continue;
      const names = LINES[lk].stations.map((s) => s[0]);
      const ia = names.indexOf(b.a);
      const ib = names.indexOf(b.b);
      if (ia < 0 || ib < 0) continue;
      const bl = Math.min(ia, ib);
      const bh = Math.max(ia, ib);
      if (lo >= bl && hi <= bh) return true;
    }
    return false;
  };

  const neighbours = (id) => {
    const n = NODES[id];
    const out = [];
    const L = LINES[n.line].stations;
    if (banLines.has(n.line)) return out;
    for (const d of [-1, 1]) {
      const j = n.idx + d;
      if (j < 0 || j >= L.length) continue;
      if (edgeBlocked(n.line, n.idx, j)) continue;
      out.push({
        to: n.line + ':' + L[j][0],
        cost: Math.abs(L[j][1] - n.off),
        kind: 'ride'
      });
    }
    for (const lk of Object.keys(LINES)) {
      if (lk === n.line || banLines.has(lk)) continue;
      const id2 = lk + ':' + n.name;
      if (!NODES[id2]) continue;
      if (banTransfers.has(n.name)) continue;
      const walk = TRANSFER_WALK[n.name] ?? 6;
      out.push({
        to: id2,
        cost: walk + head[lk] / 2 + delayFor(lk),
        kind: 'transfer',
        walk,
        wait: head[lk] / 2,
        delay: delayFor(lk),
        boardLine: lk
      });
    }
    return out;
  };

  const dist = {};
  const prev = {};
  const done = new Set();
  const heap = [];

  for (const lk of Object.keys(LINES)) {
    if (banLines.has(lk)) continue;
    const id = lk + ':' + opts.from;
    if (!NODES[id]) continue;
    const c = head[lk] / 2 + delayFor(lk);
    dist[id] = c;
    prev[id] = { start: true, line: lk, wait: head[lk] / 2, delay: delayFor(lk) };
    heap.push(id);
  }

  while (heap.length) {
    heap.sort((a, b) => dist[a] - dist[b]);
    const u = heap.shift();
    if (done.has(u)) continue;
    done.add(u);
    for (const e of neighbours(u)) {
      const nd = dist[u] + e.cost;
      if (dist[e.to] === undefined || nd < dist[e.to]) {
        dist[e.to] = nd;
        prev[e.to] = { from: u, edge: e };
        heap.push(e.to);
      }
    }
  }

  let bestId = null;
  for (const lk of Object.keys(LINES)) {
    const id = lk + ':' + opts.to;
    if (dist[id] !== undefined && (bestId === null || dist[id] < dist[bestId])) {
      bestId = id;
    }
  }
  if (!bestId) return null;

  const path = [];
  let cur = bestId;
  while (cur) {
    path.unshift(cur);
    const p = prev[cur];
    cur = p && p.from ? p.from : null;
  }

  const legs = [];
  let typical = 0;
  let worst = 0;
  let leg = null;
  const startPrev = prev[path[0]];

  const openLeg = (lk, nameFrom, wait, delay, walk) => {
    leg = {
      line: lk,
      lineName: LNAME[lk],
      from: nameFrom,
      to: nameFrom,
      ride: 0,
      stops: 0,
      wait,
      delay,
      walk: walk || 0
    };
    legs.push(leg);
    typical += wait + delay + (walk || 0);
    worst += wait * 2 + delay + (walk || 0);
  };

  openLeg(startPrev.line, NODES[path[0]].name, startPrev.wait, startPrev.delay, 0);
  for (let i = 1; i < path.length; i++) {
    const e = prev[path[i]].edge;
    const n = NODES[path[i]];
    if (e.kind === 'ride') {
      leg.to = n.name;
      leg.ride += e.cost;
      leg.stops += 1;
      typical += e.cost;
      worst += e.cost;
    } else {
      openLeg(e.boardLine, n.name, e.wait, e.delay, e.walk);
    }
  }

  const sig = legs.map((l) => l.line + ':' + l.from + '>' + l.to).join('|');
  return { legs, typical, worst, transfers: legs.length - 1, sig };
}

export function planOptions(base) {
  const results = [];
  const seen = new Set();
  const add = (r) => {
    if (r && !seen.has(r.sig)) {
      seen.add(r.sig);
      results.push(r);
    }
  };

  const best = plan(base);
  if (!best) return [];
  add(best);

  const usedLines = [...new Set(best.legs.map((l) => l.line))];
  const usedTransfers = best.legs.slice(1).map((l) => l.from);
  usedLines.forEach((lk) => add(plan({ ...base, banLines: [lk] })));
  usedTransfers.forEach((t) => add(plan({ ...base, banTransfers: [t] })));
  results.slice(0).forEach((r) =>
    r.legs.slice(1).forEach((l) => add(plan({ ...base, banTransfers: [l.from] })))
  );
  return results;
}

export function parseMessage(text) {
  const t = String(text || '').trim();
  const low = t.toLowerCase();
  const stations = findStations(t);
  const line = findLine(t);
  const num = low.match(/(\d{1,3})\s*(?:min|mins|minute|minutes)\b/);

  if (/^(clear|reset)\b/.test(low)) return { kind: 'clear' };
  if (/^(help|hi|hello|hey)\b/.test(low) && stations.length < 2) return { kind: 'help' };

  const blockIntent =
    /\bbetween\b/.test(low) ||
    /^\s*(mega\s?block|block|jumbo block)\b/.test(low) ||
    /mega\s?block (on|in|at)\b/.test(low);
  if (blockIntent && stations.length >= 2) {
    return { kind: 'block', a: stations[0], b: stations[1], line };
  }
  if (blockIntent) return { kind: 'needBlockInfo' };

  const delayIntent =
    /\b(delay|delayed|late|running late)\b/.test(low) &&
    (line || stations.length === 1) &&
    num &&
    stations.length < 2;
  if (delayIntent) {
    return { kind: 'delay', line: line || 'ALL', mins: +num[1] };
  }

  if (stations.length >= 2) {
    const t0 = parseTime(t);
    let sunday = null;
    if (/sunday/.test(low)) sunday = true;
    else if (/saturday|monday|tuesday|wednesday|thursday|friday|weekday/.test(low)) sunday = false;
    const egress = (low.match(/(\d{1,3})\s*min(?:ute)?s?\s*(?:after|from)\s*(?:the\s*)?(?:station|stn)/) || [])[1];
    return {
      kind: 'route',
      from: stations[0],
      to: stations[1],
      time: t0,
      sunday,
      egress: egress ? +egress : null,
      leaveNow: /\b(now|right now|asap)\b/.test(low),
      tomorrow: /tomorrow|\bkal\b/.test(low)
    };
  }
  return { kind: 'unknown', stations };
}

export function resolveBlockLines(a, b, preferredLine) {
  const keys = ['W', 'C', 'H', 'TH'];
  const candidates = preferredLine ? [preferredLine] : keys;
  return candidates.filter((k) =>
    lineKeysFor(k).some((lk) => {
      const names = LINES[lk].stations.map((x) => x[0]);
      return names.includes(a) && names.includes(b);
    })
  );
}

export function mapsUrl(from, to, mode) {
  return (
    'https://www.google.com/maps/dir/?api=1&origin=' +
    encodeURIComponent(from + ' railway station, Mumbai') +
    '&destination=' +
    encodeURIComponent(to + ' railway station') +
    '&travelmode=' +
    encodeURIComponent(mode)
  );
}

export function formatRouteShareText(opt, from, to, meta) {
  const lines = [
    `${from} → ${to} (${Math.round(opt.typical)} min typical, ${Math.round(opt.worst)} min worst)`
  ];
  if (meta && meta.leaveByText) lines.push(meta.leaveByText);
  opt.legs.forEach((l, i) => {
    const prefix = i === 0 ? 'Board' : `Change at ${l.from} ->`;
    lines.push(`${i + 1}. ${prefix} ${LNAME[l.line]} (${l.from} to ${l.to}, ${Math.round(l.ride)} min, ${l.stops} stops)`);
  });
  return lines.join('\n');
}

/**
 * Unified query processor shared by the PWA, the embeddable widget, and the JSON API.
 * Mutates a copy of `state` when blocks/delays are added or cleared and returns `nextState`.
 */
export function processQuery(text, state = { blocks: [], delays: [] }, settings = {}, now = new Date()) {
  const nextState = {
    blocks: [...(state.blocks || [])],
    delays: [...(state.delays || [])]
  };
  const s = {
    day: settings.day || 'auto',
    access: Math.max(0, Number(settings.access ?? 15) || 0),
    egress: Math.max(0, Number(settings.egress ?? 15) || 0)
  };
  const p = parseMessage(text);

  if (p.kind === 'clear') {
    return {
      kind: 'clear',
      nextState: { blocks: [], delays: [] },
      messages: ['Cleared all megablocks and delays.']
    };
  }

  if (p.kind === 'help') {
    return {
      kind: 'help',
      nextState,
      messages: [
        'Hi. I plan Mumbai local train routes around a deadline, megablocks and delays.',
        '1. Tell me start, destination and when you must arrive.',
        "2. Add today's megablock or delays and I will plan around them.",
        'I cover the Western, Central, Harbour (including Bandra branch) and Trans-Harbour lines.'
      ],
      examples: [
        'Bandra to Panvel, bus at 10 am on Sunday',
        'megablock on harbour line between Kurla and Vashi',
        'western line delay 15 min',
        'Dadar to Thane, reach by 7:30 pm',
        'clear'
      ]
    };
  }

  if (p.kind === 'block') {
    const target = resolveBlockLines(p.a, p.b, p.line);
    if (!target.length) {
      return {
        kind: 'blockError',
        nextState,
        severity: 'bad',
        messages: [
          `I could not find ${p.a} and ${p.b} on one line${p.line ? ` (${LNAME[p.line]})` : ''}. Check the names and say which line, for example: megablock on western line between Dadar and Andheri.`
        ]
      };
    }
    target.forEach((k) => nextState.blocks.push({ line: k, a: p.a, b: p.b }));
    return {
      kind: 'block',
      nextState,
      addedLines: target,
      messages: [
        `Added: no trains between ${p.a} and ${p.b} on ${target.map((k) => LNAME[k]).join(' and ')}. If trains still run slowly there instead, remove it and add a delay, for example: central line delay 20 min.`
      ],
      examples: ['Bandra to Panvel, bus at 10 am']
    };
  }

  if (p.kind === 'needBlockInfo') {
    return {
      kind: 'needBlockInfo',
      nextState,
      messages: ['Tell me the line and the two stations, for example: megablock on harbour line between Kurla and Vashi.']
    };
  }

  if (p.kind === 'delay') {
    nextState.delays.push({ line: p.line, mins: p.mins });
    return {
      kind: 'delay',
      nextState,
      messages: [`Added a ${p.mins} min delay on ${LNAME[p.line]}. I will add it each time you board that line.`],
      examples: ['Bandra to Panvel, bus at 10 am']
    };
  }

  if (p.kind === 'route') {
    if (p.from === p.to) {
      return {
        kind: 'sameStation',
        nextState,
        messages: ['Start and destination are the same station. Tell me two different stations.']
      };
    }

    const nowMins = now.getHours() * 60 + now.getMinutes();
    let sunday;
    if (p.sunday !== null) sunday = p.sunday;
    else if (s.day === 'sunday') sunday = true;
    else if (s.day === 'weekday') sunday = false;
    else sunday = (now.getDay() + (p.tomorrow ? 1 : 0)) % 7 === 0;

    const hasDeadline = !!p.time && !p.leaveNow;
    const refTime = hasDeadline ? p.time.mins - 60 : nowMins;
    const dayType = dayTypeFor(refTime, sunday);
    const egress = p.egress != null ? p.egress : s.egress;
    const base = {
      from: p.from,
      to: p.to,
      dayType,
      blocks: nextState.blocks,
      delays: nextState.delays
    };

    const opts = planOptions(base);
    if (!opts.length) {
      return {
        kind: 'noRoute',
        nextState,
        severity: 'bad',
        from: p.from,
        to: p.to,
        messages: [
          `I cannot find any train route from ${p.from} to ${p.to} with the megablocks you added.`,
          'Use a cab or bus for this trip, or remove a block if it is wrong.'
        ],
        links: {
          driving: mapsUrl(p.from, p.to, 'driving'),
          transit: mapsUrl(p.from, p.to, 'transit')
        }
      };
    }

    opts.sort((a, b) => (a.worst - b.worst) || (a.transfers - b.transfers));
    const fastestIdx = opts.reduce((bi, o, i) => (o.typical < opts[bi].typical ? i : bi), 0);
    const top = opts.slice(0, 3);
    const margin = sunday ? 15 : 10;

    const baseline = nextState.blocks.length ? plan({ ...base, blocks: [] }) : null;
    const baselineNote =
      baseline && baseline.sig !== top[0].sig
        ? `The megablock you added changed my advice. Without it, the best route would have been ${baseline.legs
            .map((l) => LNAME[l.line])
            .filter((v, i, a) => a.indexOf(v) === i)
            .join(' + ')}.`
        : null;

    const dayLabel = sunday ? 'Sunday' : dayType === 'peak' ? 'weekday rush hour' : 'weekday off-peak';
    const startBy = (o) => (p.time ? p.time.mins - (s.access + o.worst + egress) - margin : null);
    const rec = top[0];
    const isToday = !p.tomorrow && (p.sunday === null || p.sunday === (now.getDay() === 0));
    const late = hasDeadline && p.time.mins > nowMins && startBy(rec) < nowMins && !p.tomorrow;

    const intro = [];
    if (hasDeadline) {
      const sb = startBy(rec);
      intro.push(`To reach ${p.to} by ${fmt(p.time.mins)} (${dayLabel}), leave by ${fmt(sb)} and take option 1.`);
      if (p.time.guessed) intro.push(`I read the time as ${fmt(p.time.mins)}. Type "pm" or "am" if I got that wrong.`);
      intro.push(
        `That includes ${s.access} min to reach ${p.from}, ${egress} min at the ${p.to} end, and ${margin} min of safety. Waits are counted at the worst case (a full gap between trains).`
      );
      if (isToday && sb < nowMins && p.time.mins > nowMins) {
        intro.push('Warning: that leave time is already past. Consider a cab or leave right now and accept the risk.');
      }
    } else {
      intro.push(
        `If you leave now (${dayLabel}), here are your options from ${p.from} to ${p.to}. Tell me a deadline like "bus at 10 am" and I will work out when to leave.`
      );
    }
    if (baselineNote) intro.push(baselineNote);

    const enrichedOptions = top.map((o, i) => {
      const idxInAll = opts.indexOf(o);
      const isFastest = idxInAll === fastestIdx;
      const sb = hasDeadline ? startBy(o) : null;
      const isLate = hasDeadline && sb < nowMins && p.time.mins > nowMins && !p.tomorrow;
      const flags = [];
      if (o.transfers >= 3) flags.push('Many changes. With luggage or a crowd, this is hard and easy to miss a connection.');
      if (sunday) flags.push('Sunday: trains are fewer, so a missed train costs more time.');
      if (o.legs.some((l) => l.delay)) flags.push('Includes the delay you reported.');
      return {
        ...o,
        rank: i + 1,
        isSafest: i === 0,
        isFastest,
        leaveByMins: sb,
        leaveByFormatted: sb !== null ? fmt(sb) : null,
        isLate,
        arriveTypicalFormatted: fmt(nowMins + s.access + o.typical),
        arriveWorstFormatted: fmt(nowMins + s.access + o.worst),
        flags
      };
    });

    return {
      kind: 'route',
      nextState,
      from: p.from,
      to: p.to,
      sunday,
      dayType,
      dayLabel,
      hasDeadline,
      deadlineMins: p.time ? p.time.mins : null,
      deadlineFormatted: p.time ? fmt(p.time.mins) : null,
      late,
      access: s.access,
      egress,
      margin,
      intro,
      options: enrichedOptions,
      links: {
        transit: mapsUrl(p.from, p.to, 'transit'),
        driving: mapsUrl(p.from, p.to, 'driving')
      }
    };
  }

  if (p.stations && p.stations.length === 1) {
    return {
      kind: 'needDestination',
      nextState,
      station: p.stations[0],
      messages: [
        `I found ${p.stations[0]}. Where are you starting and where are you going? Example: ${p.stations[0]} to Panvel, reach by 10 am`
      ]
    };
  }

  return {
    kind: 'unknown',
    nextState,
    messages: [
      'I did not spot two station names in that.',
      'Try: "Bandra to Panvel, bus at 10 am" or "Dadar to Thane, reach by 7:30 pm". Check "Stations I know" to see supported names.'
    ]
  };
}
