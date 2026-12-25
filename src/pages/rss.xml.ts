import type { APIRoute } from "astro";
import site from "../data/site.json";
import { getNews, plain, yearOf } from "../lib/content";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async ({ site: base }) => {
  const items = (await getNews()).slice(0, 30).map((p) => {
    const url = new URL(`/news/${yearOf(p.data.date)}/#${p.id}`, base).href;
    return `<item><title>${esc(plain(p.data.title))}</title><link>${url}</link><guid>${url}</guid><pubDate>${p.data.date.toUTCString()}</pubDate></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.longName)}</title><link>${base}</link><description>${esc(site.description)}</description>${items.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
