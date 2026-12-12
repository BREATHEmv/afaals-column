// Makes a 1200x630 JPG of each issue's front-page masthead, used as the
// picture when an issue link is shared on WhatsApp, Facebook, X and so on.
// Run after adding a new issue: node scripts/khabaru-share.mjs
import sharp from 'sharp';
import { readdirSync, existsSync } from 'node:fs';
const root = 'public/khabaru';
for (const no of readdirSync(root).filter((d) => /^\d+$/.test(d))) {
  const src = `${root}/${no}/01.webp`;
  if (!existsSync(src)) continue;
  await sharp(src).resize({ width: 1200 }).extract({ left: 0, top: 0, width: 1200, height: 630 })
    .flatten({ background: '#FBF5EE' }).jpeg({ quality: 82, mozjpeg: true }).toFile(`${root}/${no}/share.jpg`);
}
