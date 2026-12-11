// Small lookup used by the comment approval page: post id -> title and link.
import { getCollection } from 'astro:content';
import { postUrl } from '../lib';

export async function GET() {
  const posts = await getCollection('posts');
  const index = Object.fromEntries(posts.map((p) => [p.id, { title: p.data.title, url: postUrl(p) }]));
  return new Response(JSON.stringify(index), { headers: { 'content-type': 'application/json' } });
}
