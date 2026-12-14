// Netlify mirror of the treepage-track Edge Function. Browsers on GitHub Pages
// call this host (same CORS path as track-visit) so requests are not dropped
// when sendBeacon omits Origin or blockers target *.supabase.co.

const HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*'
};

let telemetryModule;
let cachedSalt = null;
let ingestError = null;

async function shared() {
  if (!telemetryModule) {
    telemetryModule = await import('../../supabase/functions/_shared/telemetry.mjs');
  }
  return telemetryModule;
}

function supabaseSettings() {
  const { resolveSupabaseKey } = telemetryModule;
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = resolveSupabaseKey({
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY || '',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  });
  if (!url || !key) return null;
  return { url, key };
}

async function getSalt() {
  if (cachedSalt) return cachedSalt;

  const fromEnv = (process.env.TELEMETRY_SALT || '').trim();
  if (fromEnv) {
    cachedSalt = fromEnv;
    return cachedSalt;
  }

  const settings = supabaseSettings();
  if (!settings) return null;

  const { supabaseRestHeaders } = telemetryModule;
  const response = await fetch(
    `${settings.url}/rest/v1/telemetry_config?key=eq.treepage_salt&select=value`,
    { headers: supabaseRestHeaders(settings.key) }
  );
  if (!response.ok) return null;

  const rows = await response.json();
  const value = Array.isArray(rows) ? rows[0]?.value : null;
  if (typeof value !== 'string' || value.length < 16) return null;
  cachedSalt = value;
  return cachedSalt;
}

async function insertRow(row) {
  const settings = supabaseSettings();
  if (!settings) {
    ingestError = { error: 'telemetry unavailable', reason: 'missing_supabase_config' };
    throw new Error(ingestError.reason);
  }

  const { supabaseRestHeaders } = telemetryModule;
  const response = await fetch(`${settings.url}/rest/v1/treepage_events`, {
    method: 'POST',
    headers: supabaseRestHeaders(settings.key, {
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    }),
    body: JSON.stringify(row)
  });
  if (!response.ok) {
    console.error('telemetry insert rejected', response.status);
    ingestError = { error: 'telemetry insert failed', status: response.status };
    throw new Error('telemetry insert rejected');
  }
}

function netlifyRequest(event) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(event.headers || {})) {
    if (value) headers.set(name.toLowerCase(), value);
  }
  if (!headers.get('origin') && headers.get('referer')) {
    try {
      headers.set('origin', new URL(headers.get('referer')).origin);
    } catch {
      // leave origin unset; handleTelemetry will reject if not allowed
    }
  }
  const method = event.httpMethod || 'GET';
  const body = method === 'GET' || method === 'OPTIONS' ? undefined : (event.body || '');
  return new Request('https://treepage-track.netlify/.netlify/functions/treepage-track', {
    method,
    headers,
    body
  });
}

function toNetlifyResponse(response) {
  const outHeaders = { ...HEADERS };
  const allow = response.headers.get('access-control-allow-origin');
  if (allow) outHeaders['Access-Control-Allow-Origin'] = allow;
  const vary = response.headers.get('vary');
  if (vary) outHeaders.Vary = vary;
  return response.text().then((body) => ({
    statusCode: response.status,
    headers: outHeaders,
    body: body || ''
  }));
}

exports.handler = async (event) => {
  try {
    ingestError = null;
    await shared();
    const { handleTelemetry } = telemetryModule;
    const request = netlifyRequest(event);
    const response = await handleTelemetry(request, { getSalt, insert: insertRow });
    if (ingestError) {
      return {
        statusCode: 503,
        headers: HEADERS,
        body: JSON.stringify(ingestError)
      };
    }
    return await toNetlifyResponse(response);
  } catch (error) {
    console.error('treepage-track error:', error);
    return { statusCode: 500, headers: HEADERS, body: JSON.stringify({ error: 'internal error' }) };
  }
};