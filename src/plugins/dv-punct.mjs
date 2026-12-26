// Dhivehi (Thaana) punctuation for right-to-left text.
// Only touches text that contains Thaana letters, so English is never changed.
const THAANA = /[ހ-޿]/;

export function dvPunct(text) {
  if (typeof text !== 'string' || !THAANA.test(text)) return text;
  let t = text
    .replace(/(?<!\d),|,(?!\d)/g, '،')   // comma, but keep 1,000
    // semicolon, but keep the one that ends an HTML entity such as &#39; or &amp;
    .replace(/&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);|;/gi, (m) => (m === ';' ? '؛' : m))
    .replace(/\?/g, '؟')
    // curly quotes: mirror them so the opening mark faces the text in RTL
    .replace(/[“”]/g, (m) => (m === '“' ? '\u0000' : '“'))
    .replace(/\u0000/g, '”')
    // single curly quotes around Thaana: ‘text’ becomes ’text‘ (an apostrophe inside English is left alone)
    .replace(/‘([^‘’]*[ހ-޿][^‘’]*)’/g, '’$1‘');
  // straight double quotes in pairs: "text" becomes ”text“
  if ((t.match(/"/g) || []).length % 2 === 0) {
    let open = true;
    t = t.replace(/"/g, () => ((open = !open) ? '“' : '”'));
  }
  return t;
}

// Attributes whose text people read: link previews, search results, image descriptions, tooltips.
const TEXT_ATTRS = /(\s(?:content|alt|title|aria-label)=")([^"]*)(")/g;

function dvPunctAttrs(tag) {
  return tag.replace(TEXT_ATTRS, (m, a, v, z) => {
    if (!THAANA.test(v)) return m;
    const out = dvPunct(v.replace(/&quot;/g, '"').replace(/&#39;/g, "'")).replace(/"/g, '&quot;');
    return a + out + z;
  });
}

// Apply to the text between HTML tags, and to the readable attributes of each tag.
function dvPunctHtml(html) {
  return html
    .split(/(<[^>]*>)/)
    .map((part) => (part.startsWith('<') ? dvPunctAttrs(part) : dvPunct(part)))
    .join('');
}

// Astro integration: after the build, fix Dhivehi punctuation in every page,
// so titles, captions, cards and article text all get it, now and in future posts.
export function dvPunctIntegration() {
  return {
    name: 'dv-punct',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const { readdir, readFile, writeFile } = await import('node:fs/promises');
        const { fileURLToPath } = await import('node:url');
        const { join } = await import('node:path');
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.html'));
        for (const f of files) {
          const p = join(root, f);
          const html = await readFile(p, 'utf8');
          // leave <script>, <style>, <code>, <pre> and <textarea> blocks alone
          const out = html
            .split(/(<(script|style|code|pre|textarea)\b[\s\S]*?<\/\2>)/i)
            .map((part, i) => (i % 3 === 0 ? dvPunctHtml(part) : i % 3 === 1 ? part : ''))
            .join('');
          if (out !== html) await writeFile(p, out);
        }
      },
    },
  };
}
