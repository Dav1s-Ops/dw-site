// Upload a photo to R2 and print the markdown to paste. Usage:
//   node --env-file=.env scripts/img.ts ~/Pictures/red-rocks.jpg "Red Rocks at dusk" [--dry-run]

import { basename, extname } from 'node:path';
import sharp from 'sharp';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const [path, alt = '', flag] = process.argv.slice(2);
if (!path) throw new Error('Usage: scripts/img.ts <file> "<alt text>"');

// Max of 2400px wide, EXIF (GPS!) stripped, re-encoded as high quality WebP. Astro makes the samller sizes.
const body = await sharp(path)
  .rotate()
  .resize({ width: 2400, withoutEnlargement: true })
  .webp({ quality: 82 })
  .toBuffer();
const name = basename(path, extname(path))
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-');
const key = `${new Date().getFullYear()}/${name}.webp`;

if (flag !== '--dry-run') {
  const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
  });
  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
}
console.log(`${(body.length / 1024).toFixed(0)} kB → ${key}\n\n![${alt}](https://img.dw-code-blog.dev/${key})`);
