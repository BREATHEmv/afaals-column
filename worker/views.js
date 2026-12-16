// Readership counter: /api/views
//   POST {post}        -> adds one read to that article and returns { count }
//   GET  ?post=<id>    -> returns { count } without adding one
// Counts live in the same D1 database as the comments (table `views`).
// The article page only sends a POST once per browser every 12 hours, so
// reloading a page does not inflate the number. Known bots are ignored.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|curl|wget|python|node-fetch|axios/i;

let ready;
export function setupViews(env) {
  ready ??= env.DB.prepare(`CREATE TABLE IF NOT EXISTS views (
      post TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT
    )`).run().catch((e) => { ready = undefined; throw e; });
  return ready;
}

// Only count real article ids, so nobody can fill the table with junk rows.
let known;
async function isPost(id, request, env) {
  if (!known) {
    try {
      const r = await env.ASSETS.fetch(new URL('/post-index.json', request.url));
      known = r.ok ? await r.json() : null;
    } catch { known = null; }
  }
  return known ? Object.hasOwn(known, id) : true;
}

export async function views(request, env) {
  if (!env.DB) return json({ count: 0 });
  const url = new URL(request.url);

  if (request.method === 'GET') {
    const post = url.searchParams.get('post') ?? '';
    if (!post) return json({ count: 0 });
    await setupViews(env);
    const row = await env.DB.prepare('SELECT count FROM views WHERE post = ?').bind(post).first();
    return json({ count: row?.count ?? 0 });
  }

  if (request.method === 'POST') {
    let d;
    try { d = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
    const post = String(d.post ?? '').trim().slice(0, 200);
    if (!post || !(await isPost(post, request, env))) return json({ error: 'unknown post' }, 404);
    await setupViews(env);
    if (BOT.test(request.headers.get('user-agent') || '')) {
      const row = await env.DB.prepare('SELECT count FROM views WHERE post = ?').bind(post).first();
      return json({ count: row?.count ?? 0 });
    }
    const row = await env.DB.prepare(
      `INSERT INTO views (post, count, updated_at) VALUES (?, 1, ?)
       ON CONFLICT(post) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at
       RETURNING count`,
    ).bind(post, new Date().toISOString()).first();
    return json({ count: row?.count ?? 0 });
  }

  return json({ error: 'method not allowed' }, 405);
}
