import { youtubeEmbed } from "@/lib/content";

export function YoutubeEmbed({
  url,
  title,
  portrait = false,
  autoPlay = true,
}: {
  url: string;
  title: string;
  portrait?: boolean;
  autoPlay?: boolean;
}) {
  const base = youtubeEmbed(url);
  if (!base) return null;

  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (autoPlay) params.set("autoplay", "1");

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gold/20 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.45)] ${
        portrait ? "aspect-[9/16]" : "aspect-video"
      }`}
    >
      <iframe
        src={`${base}?${params.toString()}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
