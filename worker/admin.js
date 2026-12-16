import { setupViews } from './views.js';

// Comment approval page (and readership table) at /admin/ — protected by the ADMIN_PASSWORD secret
// (Cloudflare: Worker → Settings → Variables and Secrets). The browser asks for
// a user name and password; any user name works, the password must match.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function sameText(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function authorised(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const h = request.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return false;
  let pass = '';
  try { pass = atob(h.slice(6)).split(':').slice(1).join(':'); } catch { return false; }
  return sameText(pass, env.ADMIN_PASSWORD);
}

const page = (body, status = 200, extra = {}) =>
  new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Comments · Afaal's Column</title>
<style>
@font-face{font-family:Faruma;src:url(/fonts/Faruma.ttf);unicode-range:U+0780-07BF,U+060C,U+061B,U+061F}
body{margin:0;background:#FBF5EE;color:#2B1A12;font:16px/1.5 Inter,system-ui,sans-serif}
main{max-width:820px;margin:0 auto;padding:28px 20px 60px}
h1{font:600 26px/1.2 Georgia,serif;margin:0 0 4px}h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;color:#B04A1A;margin:32px 0 10px}
.c{background:#fff;border:1px solid #eadfd3;border-radius:10px;padding:14px 16px;margin:0 0 12px}
.m{font-size:13px;color:#7a6659}.m a{color:#B04A1A}
.b{white-space:pre-wrap;margin:8px 0 12px;font-family:Faruma,Inter,system-ui,sans-serif;unicode-bidi:plaintext}
form{display:inline}button{font:600 14px Inter,system-ui,sans-serif;border:0;border-radius:999px;padding:8px 16px;cursor:pointer;margin-right:6px}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #eadfd3;border-radius:10px;overflow:hidden;font-size:14px}td,th{padding:8px 12px;border-bottom:1px solid #f1e8de;text-align:left}th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#7a6659}td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}td a{color:#2B1A12;font-family:Faruma,Inter,system-ui,sans-serif}
.ok{background:#2B1A12;color:#fff}.no{background:#f1e4d8;color:#6B3A1F}.empty{color:#7a6659}
</style></head><body><main>${body}</main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...extra } });

export async function admin(request, env, setup) {
  if (!env.ADMIN_PASSWORD)
    return page('<h1>Comments</h1><p>The approval page is not switched on yet: add a secret called <b>ADMIN_PASSWORD</b> to the Worker.</p>', 503);
  if (!authorised(request, env))
    return new Response('Password needed', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Afaal\'s Column comments", charset="UTF-8"' } });
  if (!env.DB) return page('<h1>Comments</h1><p>The comments database is not connected.</p>', 503);
  await setup(env);

  if (request.method === 'POST') {
    const f = await request.formData();
    const id = Number(f.get('id'));
    const action = f.get('action');
    if (id && action === 'approve') await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
    if (id && action === 'hide') await env.DB.prepare("UPDATE comments SET status = 'pending' WHERE id = ?").bind(id).run();
    if (id && action === 'delete') await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run();
    return new Response(null, { status: 303, headers: { location: '/admin/' } });
  }

  let posts = {};
  try { posts = await (await env.ASSETS.fetch(new URL('/post-index.json', request.url))).json(); } catch {}
  const { results } = await env.DB.prepare('SELECT * FROM comments ORDER BY created_at DESC LIMIT 300').all();
  const card = (c) => {
    const p = posts[c.post];
    const where = p ? `<a href="${esc(p.url)}" target="_blank">${esc(p.title)}</a>` : esc(c.post);
    const when = new Date(c.created_at).toLocaleString('en-GB', { timeZone: 'Indian/Maldives', dateStyle: 'medium', timeStyle: 'short' });
    const btn = (action, label, cls, confirm) =>
      `<form method="post"${confirm ? ` onsubmit="return confirm('Delete this comment for good?')"` : ''}><input type="hidden" name="id" value="${c.id}"><input type="hidden" name="action" value="${action}"><button class="${cls}">${label}</button></form>`;
    return `<div class="c"><div class="m"><b>${esc(c.name)}</b>${c.email ? ` · ${esc(c.email)}` : ''} · ${when}<br>on ${where}</div>
<div class="b">${esc(c.body)}</div>
${c.status === 'pending' ? btn('approve', 'Approve', 'ok') : btn('hide', 'Hide again', 'no')}${btn('delete', 'Delete', 'no', true)}</div>`;
  };
  // Readership: live reads (D1) plus reads carried over from WordPress, highest first.
  await setupViews(env);
  const { results: counted } = await env.DB.prepare('SELECT post, count FROM views').all();
  const live = Object.fromEntries(counted.map((r) => [r.post, r.count]));
  const rows = Object.entries(posts)
    .map(([id, p]) => ({ id, ...p, live: live[id] ?? 0, total: (live[id] ?? 0) + (p.oldViews ?? 0) }))
    .sort((a, b) => b.total - a.total);
  const fmt = (n) => n.toLocaleString('en-US');
  const readership = `<h2>Readership</h2><p class="m">Reads per article page since the new site went up, plus any count brought over from WordPress. One read per browser every 12 hours; bots are left out.</p>
<table><tr><th>Article</th><th>Lang</th><th style="text-align:right">Total</th><th style="text-align:right">New site</th></tr>
${rows.map((r) => `<tr><td><a href="${esc(r.url)}" target="_blank" dir="auto">${esc(r.title)}</a></td><td>${r.lang === 'dv' ? 'DV' : 'EN'}</td><td class="n"><b>${fmt(r.total)}</b></td><td class="n">${fmt(r.live)}</td></tr>`).join('')}
</table>`;
  const pending = results.filter((c) => c.status === 'pending');
  const approved = results.filter((c) => c.status === 'approved');
  return page(`<h1>Comments</h1><p class="m">New comments wait here until you approve them.</p>
<h2>Waiting (${pending.length})</h2>${pending.map(card).join('') || '<p class="empty">Nothing waiting.</p>'}
<h2>Approved (${approved.length})</h2>${approved.map(card).join('') || '<p class="empty">None yet.</p>'}
${readership}`);
}
