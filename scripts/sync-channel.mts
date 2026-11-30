import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchUploads, mergeUploads } from "../lib/channel-sync.ts";
import type { Video } from "../lib/types.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const site = JSON.parse(await readFile(path.join(root, "content", "site.json"), "utf8")) as {
  youtubeChannelId?: string;
};
const channelId = site.youtubeChannelId || "";
if (!channelId) {
  console.error("content/site.json is missing youtubeChannelId");
  process.exit(1);
}

const videos = JSON.parse(
  await readFile(path.join(root, "content", "videos.json"), "utf8"),
) as Video[];

let ignored: string[] = [];
try {
  ignored = JSON.parse(
    await readFile(path.join(root, "content", "channel-ignore.json"), "utf8"),
  ) as string[];
} catch {
  ignored = [];
}

const uploads = await fetchUploads(channelId);
const result = mergeUploads(videos, uploads, ignored);

if (!result.added.length) {
  console.log("YouTube is already up to date.");
} else {
  await writeFile(
    path.join(root, "content", "videos.json"),
    `${JSON.stringify(result.videos, null, 2)}\n`,
  );
  console.log(`Added ${result.added.length} upload${result.added.length === 1 ? "" : "s"}:`);
  for (const video of result.added) {
    console.log(`- ${video.cluster} · ${video.slug}`);
    console.log(`  ${video.title}`);
  }
}
