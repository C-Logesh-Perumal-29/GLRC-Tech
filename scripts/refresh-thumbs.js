const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const videos = JSON.parse(fs.readFileSync(path.join(root, "content", "videos.json"), "utf8"));
const thumbsDir = path.join(root, "public", "thumbs");
const onlyPortrait = process.argv.includes("--shorts");

function videoIdFromUrl(url) {
  const match = url.match(/(?:v=|shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

function candidates(id) {
  return [
    `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/hq720.jpg`,
    `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`,
    `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${id}/oar2.jpg`,
    `https://i.ytimg.com/vi/${id}/oardefault.jpg`,
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  ];
}

async function fetchImage(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 GLRC-Tech-site" },
    redirect: "follow",
  });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 8000) return null;
  return buf;
}

async function refresh(video) {
  const id = videoIdFromUrl(video.youtubeUrl || "");
  if (!id) return;
  const portrait = video.orientation === "portrait";
  const dest = path.join(thumbsDir, `${video.slug}.webp`);
  for (const url of candidates(id)) {
    const buf = await fetchImage(url);
    if (!buf) continue;
    const tmp = path.join(thumbsDir, `${video.slug}.src.jpg`);
    fs.writeFileSync(tmp, buf);
    const args = portrait
      ? ["-y", "-i", tmp, "-vf", "crop=ih*9/16:ih", "-c:v", "libwebp", "-quality", "90", dest]
      : ["-y", "-i", tmp, "-c:v", "libwebp", "-quality", "90", dest];
    try {
      execFileSync("ffmpeg", args, { stdio: "ignore" });
    } catch {
      fs.unlinkSync(tmp);
      continue;
    }
    fs.unlinkSync(tmp);
    console.log("ok", video.slug, path.basename(url), portrait ? "9:16" : "16:9");
    return;
  }
  console.warn("miss", video.slug, id);
}

async function main() {
  const slugs = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  const list = (
    onlyPortrait
      ? videos.filter((video) => video.orientation === "portrait")
      : videos
  ).filter((video) => slugs.length === 0 || slugs.includes(video.slug));
  for (const video of list) {
    await refresh(video);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
