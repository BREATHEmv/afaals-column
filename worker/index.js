import { admin } from './admin.js';
import { views } from './views.js';

// Cloudflare Worker: serves the built site from ./dist and handles /api/comments.
// Comments need a D1 database bound as DB (see migrations/0001_comments.sql).
// New comments are saved as 'pending'; only 'approved' ones are shown.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

// Create the table on first use, so no separate migration step is needed.
let ready;
function setup(env) {
  ready ??= env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL
    )`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS comments_post ON comments (post, status)'),
  ]).catch((e) => { ready = undefined; throw e; });
  return ready;
}

async function listComments(request, env) {
  const post = new URL(request.url).searchParams.get('post');
  if (!post || !env.DB) return json([]);
  await setup(env);
  const { results } = await env.DB.prepare(
    "SELECT name, body, created_at FROM comments WHERE post = ? AND status = 'approved' ORDER BY created_at",
  ).bind(post).all();
  return json(results);
}

async function addComment(request, env) {
  if (!env.DB) return json({ error: 'comments are not set up yet' }, 503);
  let d;
  try { d = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
  if (d.website) return json({ ok: true }); // honeypot: quietly drop bots
  const name = String(d.name ?? '').trim().slice(0, 80);
  const body = String(d.body ?? '').trim().slice(0, 5000);
  const email = String(d.email ?? '').trim().slice(0, 200) || null;
  const post = String(d.post ?? '').trim().slice(0, 200);
  if (!name || !body || !post) return json({ error: 'missing fields' }, 400);
  await setup(env);
  await env.DB.prepare(
    "INSERT INTO comments (post, name, email, body, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)",
  ).bind(post, name, email, body, new Date().toISOString()).run();
  return json({ ok: true }, 201);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/comments') {
      if (request.method === 'GET') return listComments(request, env);
      if (request.method === 'POST') return addComment(request, env);
      return json({ error: 'method not allowed' }, 405);
    }
    if (pathname === '/api/views') return views(request, env);
    if (pathname === '/admin') return Response.redirect(new URL('/admin/', request.url), 301);
    if (pathname === '/admin/') return admin(request, env, setup);
    return env.ASSETS.fetch(request);
  },
};
