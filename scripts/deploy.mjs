// Lets GitHub upload the newest commit of main, then compares the live site with public/.
//
//   bun run deploy            uploads and compares
//   bun run deploy --check    only compares
import { readFileSync } from "node:fs";
import { $, Glob } from "bun";

const origin = "https://compendiums.org";
const root = new URL("..", import.meta.url).pathname;
// Cloudflare adds its bot check to every page.
const botCheck = /<script>(?:(?!<\/script>).)*cdn-cgi\/challenge-platform.*?<\/script>/s;
$.cwd(root);

const flags = Bun.argv.slice(2);
if (flags.some((flag) => flag !== "--check")) throw new Error("Usage: deploy.mjs [--check]");

if ((await $`git status --porcelain`.text()) !== "") throw new Error("Commit your changes first.");
if (flags.length === 0) {
  const commit = (await $`git rev-parse HEAD`.text()).trim();
  const main = (await $`git ls-remote origin refs/heads/main`.text()).split("\t")[0];
  if (commit !== main) throw new Error("This isn't the newest commit of main on GitHub. Push it first.");
  const started = await $`gh workflow run deploy.yml --ref main -f commit=${commit} 2>&1`.text();
  const id = /actions\/runs\/(\d+)/.exec(started)?.[1];
  if (!id) throw new Error(`GitHub didn't start the deployment:\n${started}`);
  console.log(`GitHub uploads the site: https://github.com/glockyco/compendiums.org/actions/runs/${id}`);
  await $`gh run watch ${id} --exit-status --compact --interval 10`;
}

/** What is wrong with one file of the live site, or an empty text. */
async function problemOf(file) {
  const path = file === "404.html" ? "/no-such-page" : `/${file}`.replace(/(index)?\.html$/, "");
  const response = await fetch(origin + path, { redirect: "manual", headers: { "Cache-Control": "no-cache" } });
  const body = Buffer.from(await response.arrayBuffer());
  const status = file === "404.html" ? 404 : 200;
  if (response.status !== status) return `${path} answers ${response.status}`;
  const live = file.endsWith(".html") ? Buffer.from(body.toString().replace(botCheck, "")) : body;
  return live.equals(readFileSync(`${root}public/${file}`)) ? "" : `${path} differs`;
}

const files = [...new Glob("**/*").scanSync(`${root}public`)];
let problems = [];
for (let attempt = 1; attempt <= 12; attempt++) {
  problems = (await Promise.all(files.map(problemOf))).filter(Boolean);
  if (problems.length === 0 || flags.length > 0) break;
  await Bun.sleep(5000);
}
if (problems.length > 0) throw new Error(`The live site isn't this commit:\n${problems.join("\n")}`);
console.log(`All ${files.length} files of ${origin} match this commit.`);
