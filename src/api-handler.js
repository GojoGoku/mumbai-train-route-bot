import { processQuery } from './engine.js';

function parseKeyStore(raw) {
  if (!raw || !String(raw).trim()) return null;
  const trimmed = String(raw).trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      return {};
    }
  }
  const map = {};
  trimmed
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((key) => {
      map[key] = ['*'];
    });
  return map;
}

function parseLiveAlerts(raw) {
  if (!raw) return { blocks: [], delays: [] };
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return {
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
      delays: Array.isArray(parsed.delays) ? parsed.delays : []
    };
  } catch {
    return { blocks: [], delays: [] };
  }
}

function isOriginAllowed(origin, referer, allowlist) {
  if (!Array.isArray(allowlist) || allowlist.includes('*')) return true;
  let candidate = origin;
  if (!candidate && referer) {
    try {
      candidate = new URL(referer).origin;
    } catch {
      candidate = '';
    }
  }
  if (!candidate) return false;
  return allowlist.some((allowed) => {
    const clean = String(allowed).trim().replace(/\/+$/, '');
    return clean === candidate.replace(/\/+$/, '');
  });
}

function corsHeaders(request) {
  const origin = request.headers.get('origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin === 'null' ? '*' : origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-API-Key, Authorization',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function jsonResponse(request, payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(request)
  });
}

function extractApiKey(request, url) {
  const headerKey = request.headers.get('x-api-key');
  if (headerKey) return headerKey.trim();
  const auth = request.headers.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
  const queryKey = url.searchParams.get('apiKey') || url.searchParams.get('key');
  return queryKey ? queryKey.trim() : '';
}

function authorize(request, url, env) {
  const keyStore = parseKeyStore(env && env.TRAIN_BOT_API_KEYS);
  if (!keyStore) {
    return { ok: true, mode: 'open' };
  }
  const apiKey = extractApiKey(request, url);
  if (!apiKey || !Object.prototype.hasOwnProperty.call(keyStore, apiKey)) {
    return {
      ok: false,
      status: 401,
      error: 'Invalid or missing API key. Pass X-API-Key header or ?apiKey= parameter.'
    };
  }
  const allowlist = keyStore[apiKey];
  const origin = request.headers.get('origin') || '';
  const referer = request.headers.get('referer') || '';
  if (!isOriginAllowed(origin, referer, allowlist)) {
    return {
      ok: false,
      status: 403,
      error: `Origin "${origin || 'none'}" is not allowlisted for this API key.`
    };
  }
  return { ok: true, mode: 'licensed', keyId: apiKey.slice(0, 6) + '***' };
}

export async function handlePlanRequest(request, env = {}) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }

  const url = new URL(request.url);
  const auth = authorize(request, url, env);
  if (!auth.ok) {
    return jsonResponse(request, { ok: false, error: auth.error }, auth.status);
  }

  const live = parseLiveAlerts(env && env.TRAIN_BOT_LIVE_ALERTS);

  try {
    if (request.method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim();
      if (!q) {
        return jsonResponse(
          request,
          {
            ok: false,
            error: 'Missing ?q= query parameter. Example: /api/plan?q=Bandra+to+Panvel,+bus+at+10+am'
          },
          400
        );
      }
      const settings = {
        day: url.searchParams.get('day') || 'auto',
        access: Number(url.searchParams.get('access') ?? 15),
        egress: Number(url.searchParams.get('egress') ?? 15)
      };
      const result = processQuery(q, live, settings, new Date());
      return jsonResponse(request, { ok: true, authMode: auth.mode, ...result });
    }

    if (request.method === 'POST') {
      const body = await request.json().catch(() => null);
      if (!body || typeof body.query !== 'string' || !body.query.trim()) {
        return jsonResponse(
          request,
          {
            ok: false,
            error: 'Send JSON body with { "query": "Bandra to Panvel, bus at 10 am" }'
          },
          400
        );
      }
      const state = {
        blocks: [...live.blocks, ...(Array.isArray(body.blocks) ? body.blocks : [])],
        delays: [...live.delays, ...(Array.isArray(body.delays) ? body.delays : [])]
      };
      const result = processQuery(body.query, state, body.settings || {}, new Date());
      return jsonResponse(request, { ok: true, authMode: auth.mode, ...result });
    }

    return jsonResponse(request, { ok: false, error: 'Method not allowed' }, 405);
  } catch (err) {
    console.error(`${request.method} /api/plan failed:`, err);
    return jsonResponse(request, { ok: false, error: 'Failed to process train route query' }, 500);
  }
}
