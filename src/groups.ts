import type { CollectionEntry } from 'astro:content';
type Post = CollectionEntry<'posts'>;

/** One group per article: a Dhivehi translation joins its English original. Newest first. */
export function groupPosts(posts: Post[]): Post[][] {
  const all = [...posts].sort((a, b) => +b.data.date - +a.data.date);
  const byId = new Map(all.map((p) => [p.id, p]));
  const out: Post[][] = [];
  const used = new Set<string>();
  for (const p of all) {
    if (used.has(p.id)) continue;
    const partner = p.data.translationOf ? byId.get(p.data.translationOf) : all.find((q) => q.data.translationOf === p.id);
    const g = partner ? [p, partner] : [p];
    g.sort((a) => (a.data.lang === 'en' ? -1 : 1));
    g.forEach((x) => used.add(x.id));
    out.push(g);
  }
  return out;
}
