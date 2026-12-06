/* ViarnTech leads worker (Cloudflare Workers, free plan)

   Receives registrations from the website's contact form and chatbot, and
   appends each one as a row to a CSV file in a PRIVATE GitHub repository.

   Settings (Cloudflare dashboard → Worker → Settings → Variables):
     GITHUB_TOKEN     Secret. Fine-grained token with "Contents: Read and write"
                      on the private leads repository only.
     GITHUB_REPO      e.g. "your-username/viarntech-leads"  (must be private)
     GITHUB_BRANCH    optional, default "main"
     CSV_DIR          optional, default "leads"  → leads/leads-2026-12.csv (one file per month)
     ALLOWED_ORIGINS  comma-separated site origins allowed to post,
                      e.g. "https://your-username.github.io,https://viarntech.com"
*/

export const CSV_COLUMNS = ['timestamp', 'source', 'name', 'email', 'company', 'interest', 'details', 'page', 'transcript'];
const LIMITS = { name: 100, email: 200, company: 150, interest: 200, details: 2000, page: 300, transcript: 8000, source: 50 };

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const originOk = allowed.length > 0 && allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': originOk ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: originOk ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return reply(405, { ok: false, error: 'Use POST' });
    if (!originOk) return reply(403, { ok: false, error: 'Origin not allowed' });
    if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) return reply(500, { ok: false, error: 'Worker is not configured' });

    const raw = await request.text();
    if (raw.length > 20000) return reply(413, { ok: false, error: 'Message too large' });
    let data;
    try { data = JSON.parse(raw); } catch { return reply(400, { ok: false, error: 'Invalid JSON' }); }
    if (!data || typeof data !== 'object') return reply(400, { ok: false, error: 'Invalid body' });

    // Honeypot: bots fill hidden fields. Pretend success, store nothing.
    if (data.website) return reply(200, { ok: true });

    const clean = {};
    for (const [k, max] of Object.entries(LIMITS)) clean[k] = String(data[k] ?? '').trim().slice(0, max);
    if (!clean.name) return reply(422, { ok: false, error: 'Name is required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean.email)) return reply(422, { ok: false, error: 'A valid email is required' });

    const now = new Date();
    const row = {
      ...clean,
      timestamp: now.toISOString(),
      source: clean.source || 'Website',
      page: clean.page || request.headers.get('Referer') || ''
    };

    try {
      await appendRow(env, row, now);
      return reply(200, { ok: true });
    } catch (err) {
      console.error('appendRow failed:', err && err.message);
      return reply(502, { ok: false, error: 'Could not save right now' });
    }
  }
};

/* ---------- CSV helpers ---------- */
export function csvCell(value) {
  let s = String(value ?? '');
  // Stop spreadsheet formula injection (=, +, -, @ at the start of a cell)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
export function csvLine(row) {
  return CSV_COLUMNS.map(c => csvCell(row[c])).join(',') + '\n';
}

/* ---------- GitHub storage ---------- */
function b64encode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function b64decode(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function appendRow(env, row, now = new Date()) {
  const branch = env.GITHUB_BRANCH || 'main';
  const dir = (env.CSV_DIR || 'leads').replace(/^\/+|\/+$/g, '');
  const month = now.toISOString().slice(0, 7);
  const path = `${dir}/leads-${month}.csv`;
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`;
  const headers = {
    'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'viarntech-leads-worker'
  };

  // Retry when two registrations arrive at the same moment (sha conflict).
  for (let attempt = 0; attempt < 4; attempt++) {
    const get = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
    let sha, current = '';
    if (get.status === 200) {
      const meta = await get.json();
      sha = meta.sha;
      current = meta.content ? b64decode(meta.content) : '';
    } else if (get.status === 404) {
      current = CSV_COLUMNS.join(',') + '\n';
    } else {
      throw new Error(`GitHub GET ${get.status}`);
    }
    if (current && !current.endsWith('\n')) current += '\n';

    const put = await fetch(url, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `New lead: ${row.source} (${row.timestamp})`,
        content: b64encode(current + csvLine(row)),
        branch,
        ...(sha ? { sha } : {})
      })
    });
    if (put.status === 200 || put.status === 201) return path;
    if (put.status === 409 || put.status === 422) { await new Promise(r => setTimeout(r, 250 * (attempt + 1))); continue; }
    throw new Error(`GitHub PUT ${put.status}`);
  }
  throw new Error('GitHub write kept conflicting');
}
