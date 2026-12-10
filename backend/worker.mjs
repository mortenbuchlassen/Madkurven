const maxBytes = 512_000;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json', Vary: 'Origin' };
    const respond = (data, status = 200) => Response.json(data, { status, headers });

    if (origin && origin !== env.FRONTEND_ORIGIN) return respond(null, 403);
    if (origin) headers['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: {
        ...headers,
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        'Access-Control-Max-Age': '600',
      } });
    }
    if (new URL(request.url).pathname !== '/household') return respond(null, 404);
    const token = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!token) return respond(null, 401);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
    const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');

    if (request.method === 'GET') {
      const row = await env.DB.prepare('SELECT revision, contents FROM households WHERE secret_hash = ?').bind(key).first();
      return row ? respond({ revision: row.revision, contents: JSON.parse(row.contents) }) : respond(null, 404);
    }
    if (!['POST', 'PUT'].includes(request.method)) return respond(null, 405);
    const reader = request.body?.getReader();
    if (!reader) return respond(null, 400);
    const decoder = new TextDecoder();
    let raw = '';
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return respond(null, 413);
      }
      raw += decoder.decode(value, { stream: true });
    }
    let body;
    try {
      body = JSON.parse(raw + decoder.decode());
    } catch {
      return respond(null, 400);
    }
    const contents = body?.contents;
    if (!Array.isArray(contents?.items) || !Array.isArray(contents?.route) || !Array.isArray(contents?.plans)) return respond(null, 400);
    if (request.method === 'POST') {
      const { meta } = await env.DB.prepare('INSERT OR IGNORE INTO households VALUES (?, 1, ?)').bind(key, JSON.stringify(contents)).run();
      return meta.changes ? respond({ revision: 1 }, 201) : respond(null, 409);
    }
    if (!Number.isSafeInteger(body.revision) || body.revision < 1) return respond(null, 400);
    const { meta } = await env.DB.prepare('UPDATE households SET contents = ?, revision = revision + 1 WHERE secret_hash = ? AND revision = ?').bind(JSON.stringify(contents), key, body.revision).run();
    return meta.changes ? respond({ revision: body.revision + 1 }) : respond(null, 409);
  },
};
