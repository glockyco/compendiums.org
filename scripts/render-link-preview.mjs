/**
 * Render public/link-preview.png, the image that chats and social sites show for a link to compendiums.org.
 *
 * Usage: bun run link-preview
 *
 * Prerequisite (one-time): bunx playwright install chromium
 *
 * It shows the logos of the games in public/index.html, in the same order.
 * It also renders public/apple-touch-icon.png from public/favicon.svg.
 */

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const PUBLIC_DIR = resolve(import.meta.dirname, '../public');
const index = readFileSync(resolve(PUBLIC_DIR, 'index.html'), 'utf8');
const names = [...index.matchAll(/src="\/icons\/([a-z0-9-]+)\.webp"/g)].map((match) => match[1]);
const data = (file, type) => `data:${type};base64,${readFileSync(resolve(PUBLIC_DIR, file)).toString('base64')}`;
const logos = names.map((name) => `<img src="${data(`icons/${name}.webp`, 'image/webp')}">`).join('');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
  @font-face { font-family: Figtree; src: url("${data('figtree.woff2', 'font/woff2')}"); font-weight: 300 900 }
  * { box-sizing: border-box; margin: 0 }
  body { display: grid; align-content: center; justify-items: center; height: 630px; background: #131415; color: #ecebe8; font-family: Figtree }
  div { display: flex; gap: 40px }
  img { width: 128px }
  h1 { margin: 72px 0 14px; font-size: 62px; font-weight: 600; letter-spacing: -1.5px; line-height: 1.1 }
  p { color: #a3a5aa; font-size: 34px }
</style>
<div>${logos}</div>
<h1>Fan-made wikis and maps for RPGs</h1>
<p>compendiums.org</p>`);
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
const path = resolve(PUBLIC_DIR, 'link-preview.png');
// A palette keeps the file small enough for chats that skip large images.
await sharp(await page.screenshot()).png({ palette: true, quality: 90 }).toFile(path);
console.log(path);
await browser.close();

await sharp(resolve(PUBLIC_DIR, 'favicon.svg'), { density: 270 })
  .resize(180, 180)
  .flatten({ background: '#0a121b' })
  .png()
  .toFile(resolve(PUBLIC_DIR, 'apple-touch-icon.png'));
