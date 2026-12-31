/**
 * Render public/link-preview.png, the image that chats and social sites show for a link to compendiums.org.
 *
 * Usage: bun run link-preview
 *
 * Prerequisite (one-time): bunx playwright install chromium
 *
 * The pictures are those of the cards in public/index.html, in the same order.
 * It also renders public/apple-touch-icon.png from public/favicon.svg.
 */

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const PUBLIC_DIR = resolve(import.meta.dirname, '../public');
const index = readFileSync(resolve(PUBLIC_DIR, 'index.html'), 'utf8');
const names = [...new Set([...index.matchAll(/\/images\/([a-z-]+)\.webp/g)].map((match) => match[1]))];
const shots = names
  .map((name) => `<img src="data:image/webp;base64,${readFileSync(resolve(PUBLIC_DIR, 'images', `${name}.webp`)).toString('base64')}">`)
  .join('');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
  * { box-sizing: border-box; margin: 0 }
  body { display: grid; place-content: center; justify-items: center; width: 1200px; height: 630px; background: radial-gradient(circle at 50% 20%, #12303a, #060d14 70%); color: #e8eef3; font-family: Georgia, serif }
  p { display: flex; align-items: center; gap: 16px; color: #9fb3bd; font-size: 34px }
  svg { width: 44px; fill: none; stroke: #4fc0b5; stroke-width: 2 }
  h1 { margin: 10px 0 34px; font-size: 84px; font-weight: 400; letter-spacing: -3px; line-height: 1 }
  div { display: grid; grid-template-columns: repeat(3, 336px); gap: 18px }
  img { display: block; width: 336px; height: 157px; border-radius: 10px }
</style>
<p><svg viewBox="0 0 48 48"><path d="M24 3 28.6 19.4 45 24l-16.4 4.6L24 45l-4.6-16.4L3 24l16.4-4.6L24 3Z"/></svg>compendiums.org</p>
<h1>Game Compendiums</h1>
<div>${shots}</div>`);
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
