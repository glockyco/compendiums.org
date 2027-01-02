# Contributing

You need the version of Bun that [`package.json`](package.json) names, and Python for the local server. Run all commands from the root of the repository.

```sh
bun install
bun run dev
```

The second command prints the address of the page on your computer. `bun run dry-run` checks the upload to Cloudflare without publishing anything. GitHub runs the same check for pull requests and for every push to `main`.

Bun only installs packages that are at least three days old, because harmful releases are usually found in that time. [`bunfig.toml`](bunfig.toml) sets this.

## Design

The page takes players to the right page of their game with one click. Please keep it simple:

- The logos are the only pictures. Don't add screenshots, frames or buttons around the games.
- Every game has its logo, two or three short sentences and up to four links. Say what kind of game it is, and name one or two things that are only on this compendium. Don't give every game the same sentence.
- Leave out advertising and text that is only there for search engines. Every sentence has to help a player.
- Leave out numbers that change with a game update, such as item counts or versions. They belong on the compendiums.
- Everything works with the keyboard and meets WCAG AA, in light and in dark. Nothing scrolls sideways on a phone.

## Update the pictures

The commands for pictures need Chromium. Install it once with `bunx playwright install chromium`.

| Command | What it makes |
| --- | --- |
| `bun run link-preview` | The picture that chats show for a link to compendiums.org, with the logos of all games, and the icon for phones |
| `bun run banners` | The "Like, Favorite, Share" banners for the Steam guides. `bun run banners afallon` makes only one. |

The banners are made from the logos in `steam-guides/logos/` and the colors in [`render-guide-banners.mjs`](scripts/render-guide-banners.mjs). Steam keeps its own copy, so upload a changed banner to the guide again.

## Add a game

1. Save the logo without a background as `public/icons/<name>.webp`, 128 pixels wide and high. Take it from the repository of the compendium, because its favicon has a background. The other compendiums load the logos from this address, so don't rename the files.
2. Add the game to the list in [`public/index.html`](public/index.html) like the others. Use addresses that answer without a redirect. The games have the same order as the projects on glockyco.com.
3. Add its name to the lists of names in the `<head>` of the page.
4. Run `bun run link-preview`.
5. Link the new compendium on the About pages of the other ones, where they list their other compendiums. Most have this list on the About page, and some at the bottom of every page.
6. Add it to the table in the [README](README.md#the-compendiums), take a new screenshot of the page and save it as `assets/home.webp`.

## Publish

Only the maintainer can publish. Commit all your changes and push `main`. Then sign in to the [GitHub CLI](https://cli.github.com/) and run this:

```sh
bun run deploy
```

It starts the workflow [`deploy.yml`](.github/workflows/deploy.yml) for the newest commit of `main`. The workflow uploads `public/` to Cloudflare. Then the command compares every file of the live page with `public/`.

If GitHub can't run the workflow, `bun run deploy:direct` uploads from your computer. Run `bunx wrangler login` once before you use it, and `bun run deploy --check` afterwards to compare the files. A change to the domain in [`wrangler.jsonc`](wrangler.jsonc) also needs `deploy:direct`, because the workflow doesn't change domains. Use only `compendiums.org`, without `www`.

Ardenfall, Erenshor, Idle Raiders and The Bloodline also upload with [`upload-site.yml`](.github/workflows/upload-site.yml). It needs the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID`. Both are in the GitHub environment `cloudflare`, which only `main` may use. The token of this repository may only edit the Worker `compendiums-site`.
