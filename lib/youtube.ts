export function youtubeId(url: string) {
  const match = url.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

const THUMB_SIZES = [
  "maxresdefault",
  "hq720",
  "sddefault",
  "hqdefault",
] as const;

export function youtubeThumb(
  url: string,
  size: (typeof THUMB_SIZES)[number] = "hqdefault",
) {
  const id = youtubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/${size}.jpg` : "";
}

export function youtubeThumbCandidates(url: string) {
  const id = youtubeId(url);
  if (!id) return [];
  return THUMB_SIZES.map((size) => `https://i.ytimg.com/vi/${id}/${size}.jpg`);
}

async function thumbLooksReal(src: string) {
  try {
    const res = await fetch(src, { cache: "force-cache" });
    if (!res.ok) return false;
    const length = Number(res.headers.get("content-length") || 0);
    if (length > 0 && length < 4000) return false;
    if (length >= 4000) return true;
    const bytes = new Uint8Array(await res.arrayBuffer());
    return bytes.byteLength >= 4000;
  } catch {
    return false;
  }
}

export async function resolveYoutubeThumb(url: string, fallback = "") {
  for (const src of youtubeThumbCandidates(url)) {
    if (await thumbLooksReal(src)) return src;
  }
  return fallback || youtubeThumb(url, "hqdefault");
}

export function youtubeEmbed(url: string) {
  const id = youtubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export type YoutubeMeta = {
  id: string;
  title: string;
  thumbnail: string;
};

export async function fetchYoutubeMeta(url: string): Promise<YoutubeMeta | null> {
  const id = youtubeId(url);
  if (!id) return null;
  const canonical = url.includes("/shorts/")
    ? `https://www.youtube.com/shorts/${id}`
    : `https://www.youtube.com/watch?v=${id}`;
  const res = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(canonical)}&format=json`,
    { cache: "no-store" },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { title?: string; thumbnail_url?: string };
  if (!data.title) return null;
  return {
    id,
    title: data.title,
    thumbnail: await resolveYoutubeThumb(canonical, data.thumbnail_url || ""),
  };
}
