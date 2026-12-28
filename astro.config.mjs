// @ts-check
import { readdir, readFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

// Astro copies every full-size original photo into the output even when only the
// resized versions are used. Remove the ones no page links to (about 250 MB).
const dropUnusedOriginals = {
  name: "drop-unused-originals",
  hooks: {
    "astro:build:done": async (/** @type {{ dir: URL, logger: any }} */ { dir, logger }) => {
      const root = fileURLToPath(dir);
      const files = await readdir(root, { recursive: true });
      let text = "";
      for (const f of files) if (/\.(html|css|js|xml)$/.test(f)) text += await readFile(root + f, "utf8");
      const unused = files.filter((f) => f.startsWith("_astro") && /\.(jpe?g|png)$/i.test(f) && !text.includes(f.slice(7)));
      await Promise.all(unused.map((f) => rm(root + f)));
      logger.info(`removed ${unused.length} unused originals`);
    },
  },
};

// In Markdown text, links to other sites open in a new tab, as they do on Publications.
const newTab = () => (/** @type {any} */ tree) => {
  const walk = (/** @type {any} */ node) => {
    if (node.tagName === "a" && /^https?:/.test(node.properties.href)) {
      Object.assign(node.properties, { target: "_blank", rel: "noopener" });
      node.children.push({ type: "element", tagName: "span", properties: { className: ["sr-only"] }, children: [{ type: "text", value: " (opens in a new tab)" }] });
    }
    node.children?.forEach(walk);
  };
  walk(tree);
};

export default defineConfig({
  site: "https://choulab.org",
  trailingSlash: "always",
  compressHTML: true, // Astro 7 otherwise drops spaces between inline elements
  markdown: { rehypePlugins: [newTab] },
  integrations: [sitemap(), dropUnusedOriginals],
  vite: { plugins: [tailwindcss()] },
});
