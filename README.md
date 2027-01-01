# Afaal's Column

Source for afaal.net (moving from the old WordPress blog at ahmedafaal.net), built with [Astro](https://astro.build) and hosted on Cloudflare Workers.

## Adding a post

Each post is a folder in `src/content/posts/` named `YYYY-MM-DD-slug/`, holding `index.md` and its photos.
Front matter fields: `title`, `seriesTitle: true` (for "Series | Part 1: Title", shown on two lines), `slug`, `date`, `lang` (`en` or `dv`), `category`, `tags`, `cover`, `coverCaption`,
and optionally `audio` (narration) and `video`. Dhivehi posts (`lang: dv`) render right to left in Faruma / MV Waheed.

Post URLs keep the old WordPress pattern, `/YYYY/MM/DD/slug/`, so existing links keep working.

## Local preview

    npm install
    npm run dev

## Cloudflare

Deployed as a Cloudflare Worker with static assets (`wrangler.jsonc`), built from `main` by Workers Builds:
build command `npm run build`, deploy command `npx wrangler deploy`.

- `worker/index.js` serves `dist/` and handles `/api/comments`.
- Comments: create a D1 database, run `migrations/0001_comments.sql` on it, and add it to `wrangler.jsonc` as `DB`.
  New comments are saved as `pending`; set `status = 'approved'` to show one.
