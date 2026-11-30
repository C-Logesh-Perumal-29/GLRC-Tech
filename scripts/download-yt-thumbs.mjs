import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const SIZES = ["maxresdefault", "hq720", "sddefault", "hqdefault"];
const OUT = path.join(process.cwd(), "YT Thumbnail");

function youtubeId(url) {
  const match = String(url).match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

async function pickThumb(id) {
  for (const size of SIZES) {
    const url = `https://i.ytimg.com/vi/${id}/${size}.jpg`;
    const res = await fetch(url);
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength >= 4000) return { buf, size };
  }
  return null;
}

const videos = JSON.parse(await readFile("content/videos.json", "utf8"));
await mkdir(OUT, { recursive: true });

let ok = 0;
const failed = [];

for (const video of videos) {
  const id = youtubeId(video.youtubeUrl);
  if (!id) {
    failed.push(video.slug);
    console.log(`skip ${video.slug} (no id)`);
    continue;
  }
  const picked = await pickThumb(id);
  if (!picked) {
    failed.push(video.slug);
    console.log(`fail ${video.slug}`);
    continue;
  }
  const dest = path.join(OUT, `${video.slug}.jpg`);
  await writeFile(dest, picked.buf);
  ok += 1;
  console.log(`${ok}/${videos.length} ${video.slug} ${picked.size} ${picked.buf.byteLength}b`);
}

console.log(`\nSaved ${ok} thumbnails to ${OUT}`);
if (failed.length) console.log(`Failed: ${failed.join(", ")}`);
