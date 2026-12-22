import { readFile, writeFile, mkdir, appendFile } from 'node:fs/promises';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

type ExportedPost = {
  title: string;
  slug: string;
  content: string;
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
  categories: string[];
  tags: { id: number; name: string }[];
  images: { filename: string; key: string; content_type: string }[];
};

const [file, flag] = process.argv.slice(2);
const dryRun = flag === '--dry-run';
const env = (k: string) =>
  process.env[k] ??
  (dryRun
    ? 'dry-run'
    : (() => {
        throw new Error(`Missing ${k}`);
      })());

const s3 = new S3Client({
  region: env('AWS_REGION'),
  credentials: { accessKeyId: env('AWS_ACCESS_KEY_ID'), secretAccessKey: env('AWS_SECRET_ACCESS_KEY') },
});
const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${env('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: env('R2_ACCESS_KEY_ID'), secretAccessKey: env('R2_SECRET_ACCESS_KEY') },
});

const IMG_HOST = 'https://img.dav1s.dev';
const tagSlug = (t: string) =>
  t
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
const yamlStr = (s: string) => JSON.stringify(s); // fun fact: JSON string are valid YAML

const posts: ExportedPost[] = JSON.parse(await readFile(file, 'utf8'));
const tagRedirects = new Map<number, string>();
await mkdir('src/content/posts', { recursive: true });

for (const post of posts) {
  let body = post.content;

  for (const img of post.images) {
    const objectKey = `posts/${post.slug}/${img.filename}`;

    if (!dryRun) {
      const obj = await s3.send(new GetObjectCommand({ Bucket: env('AWS_BUCKET'), Key: img.key }));
      await r2.send(
        new PutObjectCommand({
          Bucket: env('R2_BUCKET'),
          Key: objectKey,
          ContentType: img.content_type,
          Body: await obj.Body!.transformToByteArray(),
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
    }

    // The old convention was a bare ![filename] (no URL). Giving it a real one now lol
    const escaped = img.filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    body = body.replace(new RegExp(`!\\[${escaped}\\](?!\\()`, 'gi'), `![${img.filename}](${IMG_HOST}/${objectKey})`);
  }

  body = body.replace(/^```nocopy\s*$/gm, '```text'); // replace nocopy silliness

  const leftovers = body.match(/!\[[^\]]*\](?!\()/g);
  if (leftovers) console.warn(`⚠ ${post.slug}: image refs with no matching blob: ${leftovers.join(', ')}`);

  post.tags.forEach((t) => tagRedirects.set(t.id, tagSlug(t.name)));
  const frontmatter = [
    '---',
    `title: ${yamlStr(post.title)}`,
    `pubDate: ${post.created_at}`,
    post.updated_at !== post.created_at ? `updatedDate: ${post.updated_at}` : null,
    `status: ${post.status}`,
    `categories: ${JSON.stringify(post.categories)}`,
    `tags: ${JSON.stringify(post.tags.map((t) => t.name))}`,
    '---',
  ]
    .filter(Boolean)
    .join('\n');

  await writeFile(`src/content/posts/${post.slug}.md`, `${frontmatter}\n\n${body.trim()}\n`);
  console.log(`✓ ${post.slug} (${post.images.length} images)${dryRun ? ' [dry run]' : ''}`);
}

const lines = [...tagRedirects].map(([id, slug]) => `/tags/${id}  /blog/tags/${slug}  301`).join('\n');
await appendFile('public/_redirects', `\n# Tag redirects (generated)\n${lines}\n`);
console.log(`\n${posts.length} posts, ${tagRedirects.size} tag redirects written.`);
