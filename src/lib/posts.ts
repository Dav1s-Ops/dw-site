import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from './categories';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => (import.meta.env.DEV ? true : data.status === 'published'));
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function tagSlug(tag: string) {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export const logDate = (d: Date) => d.toISOString().slice(0, 10).replaceAll('-', '.');

const WPM = 220;
const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export function describePost(post: Post, posts: Post[]) {
  const i = posts.findIndex((p) => p.id === post.id);
  const body = post.body ?? '';
  // Words outside code blocks, so a long snippet doesn't inflate the read time.
  const prose = body.replace(/```[\s\S]*?```/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;

  return {
    log: pad(posts.length - i, 3), // 001 is the oldest
    total: pad(posts.length, 3),
    accent: CATEGORIES[post.data.categories[0]].color,
    minutes: pad(Math.max(1, Math.ceil(words / WPM))),
    codeBlocks: (body.match(/^```/gm) ?? []).length / 2,
    older: posts[i + 1],
    newer: posts[i - 1],
  };
}
