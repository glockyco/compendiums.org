/**
 * Fetch the Steam art of the games on public/index.html to public/images/<name>.webp.
 *
 * Usage: bun run art [name ...]
 *
 * Each card's Steam link names the app. Steam's large header image is 920x430,
 * the size this script expects.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const PUBLIC_DIR = resolve(import.meta.dirname, '../public');
const WIDTH = 736;
const HEIGHT = 344;

// Games whose large header image is missing or needs a crop.
const SOURCES = {
  // Steam has no large header for it, so take the top of the 616x353 image.
  'ancient-kingdoms': { file: 'capsule_616x353.jpg', crop: { left: 0, top: 0, width: 616, height: 288 } },
  // The header has a red frame that the other games' images lack.
  ardenfall: { crop: { left: 34, top: 10, width: 872, height: 408 } },
};

const index = readFileSync(resolve(PUBLIC_DIR, 'index.html'), 'utf8');
const games = index
  .split('<article')
  .slice(1)
  .map((card) => ({
    name: card.match(/\/images\/([a-z-]+)\.webp/)[1],
    app: card.match(/store\.steampowered\.com\/app\/(\d+)/)[1],
  }));

const wanted = process.argv.slice(2);
const unknown = wanted.filter((name) => !games.some((game) => game.name === name));
if (unknown.length) throw new Error(`No card for ${unknown.join(', ')}. Cards: ${games.map((game) => game.name).join(', ')}`);

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}

for (const { name, app } of games) {
  if (wanted.length && !wanted.includes(name)) continue;
  const { file = 'header_2x.jpg', crop } = SOURCES[name] ?? {};
  const details = await (await get(`https://store.steampowered.com/api/appdetails?appids=${app}`)).json();
  const header = details[app].data.header_image;
  const source = await (await get(new URL(file, header))).arrayBuffer();
  const image = sharp(source);
  if (crop) image.extract(crop);
  await image
    .resize({ width: WIDTH, height: HEIGHT })
    .webp({ quality: 80 })
    .toFile(resolve(PUBLIC_DIR, 'images', `${name}.webp`));
  console.log(name);
}
