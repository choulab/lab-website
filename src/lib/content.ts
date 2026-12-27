import { getCollection, type CollectionEntry } from "astro:content";

export type Person = CollectionEntry<"people">;
export type Publication = CollectionEntry<"publications">;
export type Post = CollectionEntry<"news">;

// Dates are calendar days, so format them in UTC or they can slip a day.
export const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const yearOf = (d: Date) => d.getUTCFullYear();

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const newTab = '<span class="sr-only"> (opens in a new tab)</span>';

/** Turns [label](https://...) and *italics* in a line of text into HTML. */
export const inline = (s: string) =>
  esc(s)
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, `<a class="link" href="$2" target="_blank" rel="noopener">$1${newTab}</a>`)
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
/** Longer text: a blank line starts a new paragraph, and lines that start with "- " make a list. */
export const blocks = (s: string) =>
  s.split("\n\n").map((b) => (b.startsWith("- ") ? `<ul>${b.split("\n").map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>` : `<p>${inline(b)}</p>`)).join("");
/** The same line without its links. */
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*([^*]+)\*/g, "$1");

/** Every post, newest first. */
export async function getPosts() {
  return (await getCollection("news")).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || b.id.localeCompare(a.id),
  );
}

/** Posts tagged "news": the News pages, the home page and the RSS feed. */
export const getNews = async () => (await getPosts()).filter((p) => p.data.categories.includes("news"));

export async function getNewsYears() {
  const posts = await getNews();
  return [...new Set(posts.map((p) => yearOf(p.data.date)))];
}

const endYear = (p: Person) => Number(p.data.end?.slice(-4) ?? 0);

export async function getPeople() {
  const all = (await getCollection("people")).sort((a, b) => a.data.name.localeCompare(b.data.name));
  return {
    pi: all.find((p) => p.data.pi)!,
    members: all.filter((p) => p.data.status === "current" && !p.data.pi),
    alumni: all.filter((p) => p.data.status === "alumni").sort((a, b) => endYear(b) - endYear(a)),
  };
}

/** Papers, newest first, each with its number in the full list. */
export async function getPublications() {
  const pubs = (await getCollection("publications")).sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
  return pubs.map((entry, i) => ({ entry, number: pubs.length - i }));
}

export const getAreas = async () => (await getCollection("research")).sort((a, b) => a.data.order - b.data.order);

/** The projects in one area, in order. */
export const getProjects = async (area: string) =>
  (await getCollection("projects", (p) => p.data.area.id === area)).sort((a, b) => a.data.order - b.data.order);
