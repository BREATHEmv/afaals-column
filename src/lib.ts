import type { CollectionEntry } from 'astro:content';

const TZ = 'Indian/Maldives';

export function dateParts(d: Date) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(d)
    .reduce<Record<string, string>>((a, x) => ((a[x.type] = x.value), a), {});
  return { year: p.year, month: p.month, day: p.day };
}

export function postUrl(post: CollectionEntry<'posts'>) {
  const { year, month, day } = dateParts(post.data.date);
  return `/${year}/${month}/${day}/${post.id}/`;
}

export function longDate(d: Date) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

export function readMinutes(text = '') {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 230));
}

const DV_MONTHS = ['ޖެނުއަރީ', 'ފެބްރުއަރީ', 'މާރިޗު', 'އޭޕްރިލް', 'މެއި', 'ޖޫން', 'ޖުލައި', 'އޯގަސްޓު', 'ސެޕްޓެމްބަރު', 'އޮކްޓޫބަރު', 'ނޮވެމްބަރު', 'ޑިސެމްބަރު'];

export function dateLabel(d: Date, lang: string) {
  if (lang !== 'dv') return longDate(d);
  const { year, month, day } = dateParts(d);
  return `${Number(day)} ${DV_MONTHS[Number(month) - 1]} ${year}`;
}

export function readLabel(text: string | undefined, lang: string) {
  const n = readMinutes(text);
  return lang === 'dv' ? `ކިޔުމަށް ${n} މިނެޓު` : `${n} min read`;
}

/** Short plain-text teaser: the excerpt field, or the first paragraph of the body. */
export function teaser(body = '', excerpt?: string, max = 190) {
  if (excerpt) return excerpt;
  const para = body
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .find((x) => x && !x.startsWith('#') && !x.startsWith('!') && !x.startsWith('<') && !/^\d+\./.test(x) && !x.startsWith('-'));
  const text = (para ?? '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ');
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(' ', max)).replace(/[,;:،؛]$/, '') + ' …';
}
