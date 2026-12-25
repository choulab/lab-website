// Turns the built site (dist/) into the single-page preview shown on claude.ai.
// Run "npm run preview:claude"; the result is in preview/, ready to publish as an artifact.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const out = "preview", PACK = 2_900_000;
await rm(out, { recursive: true, force: true });
await mkdir(`${out}/f/l`, { recursive: true });

const copied = new Set();
const copy = async (src, dir = "f") => {
  const to = `${dir}/${basename(src)}`;
  if (!copied.has(to)) { copied.add(to); await cp(`dist${src}`, `${out}/${to}`); }
  return `./${to}`;
};
const replaceAsync = async (s, re, fn) => {
  const parts = await Promise.all([...s.matchAll(re)].map((m) => fn(...m)));
  return s.replace(re, () => parts.shift());
};
const between = (s, a, b) => s.slice(s.indexOf(a) + a.length, s.indexOf(b, s.indexOf(a)));

// Lightbox photos load only when opened, so they stay as files.
const lightbox = (s) => replaceAsync(s, /data-full="([^"]+)"/g, async (_, u) => `data-full="${await copy(u, "f/l")}"`);

// Images on inner pages go into a few bundles, loaded after the first page.
const keys = new Map();
const packed = (s) => s.replace(/<img\b[^>]*>/g, (tag) => {
  const src = tag.match(/ src="([^"]+)"/)[1];
  if (!keys.has(src)) keys.set(src, `i${keys.size}`);
  return tag.replace(/ (src|srcset|sizes|loading|decoding|fetchpriority)="[^"]*"/g, "").replace("<img", `<img data-k="${keys.get(src)}"`);
});

const pages = {};
for (const f of (await readdir("dist", { recursive: true })).filter((f) => f.endsWith("/index.html")).sort()) {
  const html = await readFile(`dist/${f}`, "utf8");
  pages[`/${f.slice(0, -"/index.html".length)}`] = { t: between(html, "<title>", "</title>"), m: await lightbox(packed(between(html, '<main id="main">', "</main>"))) };
}
await writeFile(`${out}/f/pages.json`, JSON.stringify(pages));

let pack = {}, size = 0, packs = 0;
const flush = async () => { if (size) await writeFile(`${out}/f/photos-${packs++}.json`, JSON.stringify(pack)); pack = {}; size = 0; };
const type = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" };
for (const [src, k] of keys) {
  const data = await readFile(`dist${src}`, "base64");
  if (size + data.length > PACK) await flush();
  if (!type[src.split(".").pop()]) throw new Error(`Unexpected image type: ${src}`);
  pack[k] = data; size += data.length;
}
await flush();

let home = await lightbox(await readFile("dist/index.html", "utf8"));
const css = home.match(/<link rel="stylesheet" href="([^"]+)"/)[1];
await writeFile(`${out}/f/site.css`, await replaceAsync((await readFile(`dist${css}`, "utf8")).replace(/,\s*url\([^)]+\.woff\)\s*format\("woff"\)/g, ""), /url\((\/_astro\/[^)]+)\)/g, async (_, u) => `url(./${basename(await copy(u))})`));
home = home.replace(/<link rel="stylesheet"[^>]*>/, '<link rel="stylesheet" href="./f/site.css">');
home = home.replace(/<link rel="(canonical|icon|apple-touch-icon|alternate)"[^>]*>|<meta (property|name)="(og|twitter):[^>]*>/g, "");
home = home.replace("</head>", `<meta name="claude:search" content="Full preview of the Chou Lab website: home, research areas, team, publications with filters, news by year, join us, resources and contact."><link rel="icon" href="${await copy("/favicon-32.png")}"></head>`);
home = await replaceAsync(home, /\/_astro\/[^"\s,]+/g, (u) => copy(u));
const router = (await readFile("tools/preview-router.js", "utf8")).replace(/^\/\/.*\n/, "").replace("PACKS", String(packs));
home = home.replace("</body>", () => `<script>${router}</script></body>`);
await writeFile(`${out}/index.html`, home);
console.log(`${Object.keys(pages).length + 1} pages, ${copied.size + packs + 3} files in ${out}/`);
