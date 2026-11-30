import type { ClusterId, Video } from "@/lib/types";

export const CHANNEL_IGNORE_PATH = "content/channel-ignore.json";

export type ChannelUpload = {
  id: string;
  title: string;
  url: string;
  published: string;
  description: string;
};

const CLUSTER_WORDS: { id: ClusterId; words: string[] }[] = [
  {
    id: "ai-tech",
    words: [
      "ai",
      "python",
      "coding",
      "programming",
      "chatgpt",
      "openai",
      "machinelearning",
      "deeplearning",
      "javascript",
      "typescript",
      "react",
      "github",
    ],
  },
  {
    id: "science-space",
    words: [
      "space",
      "science",
      "sun",
      "sunlight",
      "physics",
      "cosmos",
      "nasa",
      "planet",
      "blackhole",
      "quantum",
      "astronomy",
    ],
  },
  {
    id: "mystery-facts",
    words: ["mystery", "horror", "thriller", "halloween", "ghost", "haunted", "scary"],
  },
  {
    id: "business-finance",
    words: ["business", "finance", "money", "stock", "invest", "market", "startup"],
  },
  {
    id: "stories",
    words: ["animation", "story", "amma", "appa", "emotional", "comedy", "family", "divine"],
  },
];

const WEAK_SLUG_WORDS = new Set([
  "tamil",
  "animation",
  "short",
  "shorts",
  "video",
  "youtube",
  "story",
  "the",
  "a",
  "and",
]);

function decodeXml(text: string) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, digits: string) => String.fromCodePoint(Number(digits)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function tagText(block: string, tag: string) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? decodeXml(match[1].trim()) : "";
}

export function youtubeVideoId(url: string) {
  const match = String(url).match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : "";
}

export function parseChannelFeed(xml: string): ChannelUpload[] {
  return xml
    .split(/<entry\b/)
    .slice(1)
    .map((block) => {
      const id = tagText(block, "yt:videoId");
      let url = "";
      for (const link of block.matchAll(/<link\b([^>]*)\/?>/g)) {
        const attrs = link[1];
        const href = attrs.match(/\bhref="([^"]+)"/)?.[1] ?? "";
        const rel = attrs.match(/\brel="([^"]+)"/)?.[1] ?? "";
        if (rel === "alternate" && href) url = decodeXml(href);
      }
      if (!url && id) url = `https://www.youtube.com/watch?v=${id}`;
      return {
        id,
        title: tagText(block, "title"),
        url,
        published: tagText(block, "published"),
        description: tagText(block, "media:description"),
      };
    })
    .filter((upload) => upload.id && upload.title);
}

export async function fetchUploads(channelId: string): Promise<ChannelUpload[]> {
  const response = await fetch(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`,
    {
      cache: "no-store",
      headers: { "User-Agent": "GLRCWeb/1.0" },
    },
  );
  if (!response.ok) {
    throw new Error(`YouTube feed returned ${response.status}`);
  }
  return parseChannelFeed(await response.text());
}

function wordHit(haystack: string, word: string) {
  if (word.length <= 3) {
    return new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`, "i").test(haystack);
  }
  return haystack.includes(word);
}

export function guessCluster(title: string, description: string): ClusterId {
  const tags = [...description.matchAll(/#([\p{L}\p{N}_]+)/gu)].map((match) =>
    match[1].toLowerCase(),
  );
  const haystack = `${title}\n${description}`.toLowerCase();
  let best: ClusterId = "stories";
  let bestScore = 0;
  for (const rule of CLUSTER_WORDS) {
    let score = 0;
    for (const word of rule.words) {
      if (tags.some((tag) => tag === word || (word.length > 3 && tag.includes(word)))) {
        score += 3;
      } else if (wordHit(haystack, word)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      best = rule.id;
      bestScore = score;
    }
  }
  return best;
}

export function uploadBlurb(description: string) {
  const chunks = description
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const kept: string[] = [];
  for (const chunk of chunks) {
    if (chunk.startsWith("#") || /subscribe/i.test(chunk)) break;
    kept.push(chunk);
    if (kept.join(" ").length >= 180) break;
  }
  let text = kept
    .join(" ")
    .replace(/\*\*/g, "")
    .replace(/\s+#\S+/g, "")
    .trim();
  if (text.length > 320) {
    text = `${text.slice(0, 317).replace(/\s+\S*$/, "")}…`;
  }
  return text;
}

function hashtagSlug(description: string) {
  const generic = /tamil|animation|shorts|youtube|story|comedy|emotional|glrc|pixar|cute|funny|divine/;
  for (const match of description.matchAll(/#([A-Za-z][A-Za-z0-9]{5,})/g)) {
    const tag = match[1].toLowerCase();
    if (!generic.test(tag)) return tag;
  }
  return "";
}

function slugFromTitle(title: string, description: string, id: string, taken: Set<string>) {
  const latin = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
  const meaningful = latin
    .split("-")
    .filter((word) => word && !WEAK_SLUG_WORDS.has(word))
    .join("");
  let slug = meaningful.length >= 6 ? latin : hashtagSlug(description) || id.toLowerCase();
  if (taken.has(slug)) slug = `${slug}-${id.toLowerCase()}`.slice(0, 60);
  taken.add(slug);
  return slug;
}

export function mergeUploads(
  videos: Video[],
  uploads: ChannelUpload[],
  ignoredIds: string[] = [],
): { videos: Video[]; added: Video[] } {
  const taken = new Set(videos.map((video) => video.slug));
  const known = new Set(
    videos.map((video) => youtubeVideoId(video.youtubeUrl)).filter(Boolean),
  );
  const ignored = new Set(ignoredIds);
  let order = videos.reduce((max, video) => Math.max(max, video.order || 0), 0);
  const added: Video[] = [];

  const fresh = uploads
    .filter((upload) => upload.id && !known.has(upload.id) && !ignored.has(upload.id))
    .sort((a, b) => a.published.localeCompare(b.published));

  for (const upload of fresh) {
    const short = upload.url.includes("/shorts/");
    order += 1;
    const video: Video = {
      slug: slugFromTitle(upload.title, upload.description, upload.id, taken),
      title: upload.title,
      tamilTitle: "",
      description: uploadBlurb(upload.description),
      cluster: guessCluster(upload.title, upload.description),
      format: short ? "short" : "story",
      orientation: short ? "portrait" : "landscape",
      youtubeUrl: upload.url,
      featured: false,
      order,
    };
    added.push(video);
  }

  return { videos: [...videos, ...added], added };
}
