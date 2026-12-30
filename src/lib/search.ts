import type { Entry } from './posts';

export const toWords = (q: string) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);

export function matches(e: Entry, words: string[]) {
  const hay = [e.title, e.description, ...e.tags, ...e.categories].join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Splits text into runs, marking the ones that match a word, so they can be highlighted. */
export function highlight(text: string, words: string[]) {
  if (!words.length) return [{ text, hit: false }];
  const re = new RegExp(`(${words.map(escape).join('|')})`, 'gi');
  return text
    .split(re)
    .filter(Boolean)
    .map((t) => ({ text: t, hit: words.includes(t.toLowerCase()) }));
}

type Pagefind = { search: (q: string) => Promise<{ results: { data: () => Promise<{ url: string }> }[] } | null> };
const PAGEFIND = '/pagefind/pagefind.js'; // written by astro-pagefind at build time; absent in `npm run dev`
let loading: Promise<Pagefind | null> | undefined;

/**
 * Full-text search. Resolves to the paths of matching posts ('/blog/some-post'),
 * or null when there's no index to search (in dev) or it failed to load.
 */
export async function fullText(q: string): Promise<string[] | null> {
  loading ??= import(/* @vite-ignore */ PAGEFIND).catch(() => null);
  const pagefind = await loading;
  const search = await pagefind?.search(q);
  if (!search) return null;
  const pages = await Promise.all(search.results.slice(0, 40).map((r) => r.data()));
  return pages.map((p) => p.url.replace(/\/$/, ''));
}
