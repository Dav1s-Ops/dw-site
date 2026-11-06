import { readFile, writeFile, mkdir } from "node:fs/promises";

type ExportedPost = {
    title: string; slug: string; content: string; status: 'draft' | 'published';
    created_at: string; updated_at: string;
    categories: string[];
    tags: { id: number; name: string }[];
    images: { filename: string; key: string; content_type: string }[];
};

const [file, flag] = process.argv.slice(2);
const dryRun = flag === '--dry-run';
const yamlStr = (s: string) => JSON.stringify(s); // fun fact: JSON string are valid YAML

const posts: ExportedPost[] = JSON.parse(await readFile(file, 'utf8'));
await mkdir('src/content/posts', { recursive: true });

for (const post of posts) {
  let body = post.content;

  const frontmatter = [
    '---',
    `title: ${yamlStr(post.title)}`,
    `pubDate: ${post.created_at}`,
    post.updated_at !== post.created_at ? `updatedDate: ${post.updated_at}` : null,
    `status: ${post.status}`,
    `categories: ${JSON.stringify(post.categories)}`,
    `tags: ${JSON.stringify(post.tags.map((t) => t.name))}`,
    '---',
  ].filter(Boolean).join('\n');

  await writeFile(`src/content/posts/${post.slug}.md`, `${frontmatter}\n\n${body.trim()}\n`);
  console.log(`✓ ${post.slug} (${post.images.length} images)${dryRun ? ' [dry run]' : ''}`);
}