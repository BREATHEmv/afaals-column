// Small lookup used by the admin page and the read counter: post id -> title, link, language
// and the read count carried over from the old WordPress site.
import { getCollection } from 'astro:content';
import { postUrl } from '../lib';

export async function GET() {
  const posts = await getCollection('posts');
  const index = Object.fromEntries(posts.map((p) => [p.id, { title: p.data.title, url: postUrl(p), lang: p.data.lang, oldViews: p.data.oldViews }]));
  return new Response(JSON.stringify(index), { headers: { 'content-type': 'application/json' } });
}
