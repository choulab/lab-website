import type { APIContext } from "astro";
import site from "../data/site.json";
import { getNews } from "../lib/content";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export async function GET({ site: base }: APIContext) {
  const items = (await getNews()).filter((p) => p.data.categories.includes("news")).slice(0, 30).map((p) => {
    const url = new URL(`/news/${p.id}/`, base).href;
    return `<item><title>${esc(p.data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${p.data.date.toUTCString()}</pubDate></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.longName)}</title><link>${base}</link><description>${esc(site.description)}</description>${items.join("")}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
