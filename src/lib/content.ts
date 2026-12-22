import { getCollection, type CollectionEntry } from "astro:content";

export type Person = CollectionEntry<"people">;
export type Publication = CollectionEntry<"publications">;
export type Post = CollectionEntry<"news">;

// Dates are stored as calendar days, so format them in UTC or they can slip a day.
export const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const yearOf = (d: Date) => d.getUTCFullYear();

export async function getNews() {
  const posts = await getCollection("news");
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || b.id.localeCompare(a.id));
}

export async function getPeople() {
  const all = (await getCollection("people")).sort((a, b) => a.data.name.localeCompare(b.data.name));
  return {
    pi: all.find((p) => p.data.pi)!,
    members: all.filter((p) => p.data.status === "current" && !p.data.pi),
    alumni: all.filter((p) => p.data.status === "alumni"),
    all,
  };
}

/** Published papers, newest first, each with its number in the full list. */
export async function getPublications() {
  const pubs = (await getCollection("publications", (p) => !p.data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
  return pubs.map((entry, i) => ({ entry, number: pubs.length - i }));
}

export function groupByYear<T>(items: T[], date: (t: T) => Date) {
  const years = new Map<number, T[]>();
  for (const it of items) {
    const y = yearOf(date(it));
    years.set(y, [...(years.get(y) ?? []), it]);
  }
  return [...years.entries()].sort((a, b) => b[0] - a[0]);
}
