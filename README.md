# compendiums.org

The landing page at [compendiums.org](https://compendiums.org/). It links to the game compendiums, which run on their own subdomains, and is served as static files by Cloudflare Workers.

## Setup

Use the Bun version in [`package.json`](package.json) so local installs, Renovate and CI use the same lockfile format. You also need Python available as `python3` for the local server. Deployment needs access to the Cloudflare account.

[`bunfig.toml`](bunfig.toml) delays newly released dependencies before Bun can resolve them, so fresh releases have time to settle.

## Commands

```sh
bun install
bun run dev        # serves public/ and prints the local URL
bun run dry-run    # checks the Worker bundle, as CI does on every push
bun run deploy     # lets GitHub upload main to compendiums.org, then checks the live site
bun run previews   # recaptures every card screenshot from its live site
bun run banners    # renders the "Like, Favorite, Share" banners for the Steam guides
bun run link-preview # renders the image that chats show for a link to compendiums.org, and the icon for phones
```

`bun run deploy` starts the workflow [`deploy.yml`](.github/workflows/deploy.yml) for the newest commit of `main` and needs a signed-in `gh`. The workflow uploads `public/` to the Cloudflare Worker that [`wrangler.jsonc`](wrangler.jsonc) configures. Then the command compares every file of the live site with `public/`. When GitHub doesn't work, `bun run deploy:direct` uploads from your computer. It needs `bunx wrangler login` once, and so does a change to the domain.

The upload itself is in [`upload-site.yml`](.github/workflows/upload-site.yml), which other compendiums can use too. It reads the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID` from the GitHub environment `cloudflare`, which only `main` may use. The token may only edit the Worker `compendiums-site`.

`bun run previews afallon` recaptures one screenshot. Look at the images before deploying, then run `bun run link-preview`, because the image for shared links shows them too. `previews`, `link-preview` and `banners` need `bunx playwright install chromium` once per machine.

## Adding a project

1. Add a card to [`public/index.html`](public/index.html). It has the game's name, a link to its Steam store page, one line about the game and up to six links to the pages that players need most. Use addresses that answer without a redirect. Cards are listed in the same order as the projects on glockyco.com.
2. Add the game to the three lists of names in the page's `<head>`.
3. Run `bun run previews <name>`, then `bun run link-preview`, which adds the site to the image for shared links.
4. Add the site's logo without a background at `/icons/<name>.webp`, 128 pixels square. Take it from the compendium's repository rather than its favicon, because favicons carry a background. This page doesn't show the logos, but the compendiums load them from this address, so keep each file name.
5. Link the new compendium from the "More Compendiums" section of the other compendiums' About pages.
6. Add its repository to the list below.

## Repositories

| Compendium | Repository |
| --- | --- |
| [Afallon](https://afallon.compendiums.org/) | [afallon-compendium](https://github.com/glockyco/afallon-compendium) |
| [Ancient Kingdoms](https://ancient-kingdoms.compendiums.org/) | [ancient-kingdoms-mods](https://github.com/glockyco/ancient-kingdoms-mods) |
| [Ardenfall](https://ardenfall.compendiums.org/) | [ardenfall-compendium-feedback](https://github.com/glockyco/ardenfall-compendium-feedback), for reports only |
| [Erenshor](https://erenshor.compendiums.org/) | [erenshor-data-mining](https://github.com/glockyco/erenshor-data-mining) |
| [Idle Raiders](https://idle-raiders.compendiums.org/) | [idle-raiders-compendium](https://github.com/glockyco/idle-raiders-compendium) |
| [The Bloodline](https://the-bloodline.compendiums.org/) | [bloodline-compendium](https://github.com/glockyco/bloodline-compendium) |

## Steam guide banners

Each compendium's Steam guide ends with a "Like, Favorite, Share" banner. `bun run banners` renders them to `steam-guides/<name>.png` from the logos in `steam-guides/logos/` and the colors in [`scripts/render-guide-banners.mjs`](scripts/render-guide-banners.mjs). `bun run banners afallon` renders one. Steam keeps its own copy, so upload a changed banner to the guide again.

## Design

The page gets a player to the right page of their game in one click. Each card shows a screenshot of the start page it opens, so players see what they get. On a 1440 by 900 screen, all six cards fit without scrolling.

It has no marketing copy, and no text that is only there for search engines. Numbers that change with a game update, such as item counts or versions, stay on the compendiums. GitHub has one link in the header instead of one per card, because not every compendium has its code there.

Target WCAG AA with full keyboard use and no horizontal scrolling on phones.

Use only the apex domain, without a `www` DNS record or redirect. Compendium deploys replace their assets rather than retaining every earlier file for search engines' stored pages.

## License

The source code is licensed under the [MIT License](LICENSE). The license does not cover the preview screenshots, the logos and banners in `steam-guides/` or the games' names, text and artwork they show.
