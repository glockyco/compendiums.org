/**
 * Render the "Like, Favorite, Share" banners for the end of the Steam guides.
 *
 * Usage:
 *   bun run banners                (every guide)
 *   bun run banners idle-raiders   (only the named guides)
 *
 * Prerequisite (one-time): bunx playwright install chromium
 *
 * Each banner is written to steam-guides/<name>.png. Its colors come from the game's
 * compendium. The background is opaque, because Steam shows transparent pixels as white.
 */

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const GUIDES_DIR = resolve(import.meta.dirname, '../steam-guides');
const WIDTH = 1200;
const HEIGHT = 260;

const guides = {
  afallon: { back: '#15191b', frame: '#29413d', button: '#21302f', edge: '#3d5e59', label: '#d5b978', title: '#f8fafc' },
  'ancient-kingdoms': { back: '#070716', frame: '#2b2c4d', button: '#17182f', edge: '#4a4568', label: '#ecbb62', title: '#f8fafc' },
  ardenfall: { back: '#220c10', frame: '#5b2d32', button: '#462026', edge: '#a4686a', label: '#ffc58a', title: '#fff1dd' },
  erenshor: { back: '#0a0e14', frame: '#1f2c39', button: '#111922', edge: '#35506a', label: '#e2b15a', title: '#e8eff6', thing: 'maps' },
  'fractured-realms': { back: '#000000', frame: '#4d3a1b', button: '#10201a', edge: '#2c6b4a', label: '#5fe08f', title: '#f3ead6', thing: 'data sheet' },
  'idle-raiders': { back: '#11111f', frame: '#393955', button: '#24243e', edge: '#564d74', label: '#ffda8d', title: '#f3f2ff' }
};

const icons = {
  LIKE: '<g transform="translate(0 -1.5)"><rect x="1" y="14" width="7" height="20" rx="1"/><path d="M11 14l7-10c1.5-2 5-1 5 2v7h8c3 0 4.5 2.5 3.5 5l-4 13c-.5 1.8-2 3-4 3H11z"/></g>',
  FAVORITE: '<path d="M18 2l4.5 11h12l-9.5 7 3.5 12-10.5-7-10.5 7 3.5-12-9.5-7h12z"/>',
  SHARE: '<path d="M21 4l13 12-13 12v-7.5C12 20.5 6 23 2 30c.5-10 7-17 19-18.5z"/>'
};

function markup(name, { back, frame, button, edge, label, title, thing = 'compendium' }) {
  const logo = readFileSync(resolve(GUIDES_DIR, 'logos', `${name}.webp`)).toString('base64');
  const buttons = Object.entries(icons)
    .map(([text, icon]) => `<span><svg viewBox="0 0 36 36" width="36" height="36" fill="currentColor">${icon}</svg>${text}</span>`)
    .join('');
  return `<style>
    * { box-sizing: border-box; margin: 0 }
    body { width: ${WIDTH}px; height: ${HEIGHT}px; padding: 10px; background: ${back}; font: 700 24px Arial, sans-serif }
    main { display: flex; align-items: center; gap: 35px; height: 100%; padding: 0 45px; border: 2px solid ${frame}; border-radius: 16px }
    img { width: 180px; height: 180px; object-fit: contain }
    h1 { margin-bottom: 20px; color: ${title}; font-size: 38px; line-height: 1 }
    div div { display: flex; gap: 20px }
    span { display: flex; align-items: center; gap: 14px; height: 58px; padding: 0 28px 0 22px; border: 2px solid ${edge}; border-radius: 10px; background: ${button}; color: ${label} }
  </style>
  <main><img src="data:image/webp;base64,${logo}"><div><h1>Found the ${thing} useful?</h1><div>${buttons}</div></div></main>`;
}

const requested = process.argv.slice(2);
const unknown = requested.filter((name) => !(name in guides));
if (unknown.length > 0) {
  console.error(`Unknown guide(s): ${unknown.join(', ')}`);
  console.error(`Known: ${Object.keys(guides).join(', ')}`);
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
for (const name of requested.length > 0 ? requested : Object.keys(guides)) {
  await page.setContent(markup(name, guides[name]));
  await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
  const path = resolve(GUIDES_DIR, `${name}.png`);
  await page.screenshot({ path });
  console.log(path);
}
await browser.close();
