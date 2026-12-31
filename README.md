# compendiums.org

The landing page at [compendiums.org](https://compendiums.org/). It links to the game compendiums, which run on their own subdomains, and is served as static files by Cloudflare Workers.

## Setup

Use the Bun version in [`package.json`](package.json) so local installs, Renovate and CI use the same lockfile format. You also need Python available as `python3` for the local server and Node.js for preview capture. Deployment needs access to the Cloudflare account.

[`bunfig.toml`](bunfig.toml) delays newly released dependencies before Bun can resolve them, so fresh releases have time to settle.

## Commands

```sh
bun install
bun run dev        # serves public/ and prints the local URL
bun run dry-run    # checks the Worker bundle, as CI does on every push
bun run deploy     # deploys to compendiums.org
bun run previews   # recaptures every card screenshot from its live site
bun run banners    # renders the "Like, Favorite, Share" banners for the Steam guides
bun run link-preview # renders the image that chats show for a link to compendiums.org
```

`bun run deploy` publishes `public/` to the Cloudflare Worker that [`wrangler.jsonc`](wrangler.jsonc) configures.

`bun run previews afallon` recaptures one card. A screenshot that differs from the existing image only by rendering noise keeps the existing file, so `git status` lists exactly the previews that changed. Review them before deploying. The first capture on a machine needs `bunx playwright install chromium`.

## Adding a project

1. Add the game to the sentence under the heading and link it to its Steam store page.
2. Add a card to [`public/index.html`](public/index.html) with the game name as its label. A live project goes under "Available now" with a preview image at `/images/<name>.webp`, sized like the other cards, and its site's logo without a background at `/icons/<name>.webp`, 128 pixels square. Take the logo from the compendium's repository rather than its favicon, because favicons carry a background. The compendiums' About pages load these logos from this address, so keep each logo's file name. Cards are listed in the same order as the projects on glockyco.com. A project that is not live yet goes under "Work in progress" as a row with a line icon and no image.
3. For a new live project, run `bun run previews <name>`. It captures the preview at the size that the card's image declares. Then run `bun run link-preview`, which adds the new logo to the image for shared links.
4. Link the new compendium from the "More Compendiums" section of the other compendiums' About pages.

## Steam guide banners

Each compendium's Steam guide ends with a "Like, Favorite, Share" banner. `bun run banners` renders them to `steam-guides/<name>.png` from the logos in `steam-guides/logos/` and the colors in [`scripts/render-guide-banners.mjs`](scripts/render-guide-banners.mjs). `bun run banners afallon` renders one. Steam keeps its own copy, so upload a changed banner to the guide again.

## Design

The page is a plain directory: the game names, screenshots of the current live sites, and links to each compendium's own subdomain. It has no descriptions or marketing copy and does not take on any one game's look. The Ko-fi link stays a quiet link below the projects. Target WCAG AA with full keyboard use and no horizontal scrolling on phones.

Use only the apex domain, without a `www` DNS record or redirect. Compendium deploys replace their assets rather than retaining every earlier file for search engines' stored pages.

## License

The source code is licensed under the [MIT License](LICENSE). The license does not cover the preview screenshots, the logos and banners in `steam-guides/` or the games' names, text and artwork they show.
