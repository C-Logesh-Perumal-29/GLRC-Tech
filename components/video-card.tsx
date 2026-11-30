import Link from "next/link";
import type { Video } from "@/lib/types";
import { YtThumb } from "@/components/yt-thumb";
import { getCluster, seriesLabels, watchHref } from "@/lib/content";

function PlayMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5.14v13.72L19.06 12 8 5.14z" />
    </svg>
  );
}

export function VideoCard({
  video,
  index = 0,
}: {
  video: Video;
  index?: number;
}) {
  const cluster = getCluster(video.cluster);
  const portrait = video.orientation === "portrait";

  return (
    <article
      className={`rise-in group card-gold overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.35)] ${
        portrait ? "rounded-xl" : "rounded-2xl"
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <Link href={watchHref(video)} className="block">
        <div
          className={`relative overflow-hidden ${
            portrait ? "aspect-[9/16]" : "aspect-video"
          }`}
        >
          <YtThumb
            video={video}
            sizes={
              portrait
                ? "(max-width: 640px) 25vw, (max-width: 1024px) 14vw, 10vw"
                : "(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw"
            }
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <div
            className={`absolute inset-0 bg-gradient-to-t to-black/10 ${
              portrait
                ? "from-[#020617] via-[#020617]/25"
                : "from-[#020617]/35 via-transparent"
            }`}
          />
          <div
            className={`absolute flex flex-wrap ${
              portrait
                ? "top-1.5 left-1.5 max-w-[92%] gap-1"
                : "top-2 left-2 gap-1.5"
            }`}
          >
            <span
              className={`cluster-chip ${
                portrait
                  ? "!px-1.5 !py-px !text-[7px] !tracking-[0.08em]"
                  : "!px-2 !py-0.5 !text-[9px] !tracking-[0.12em]"
              }`}
            >
              {cluster?.label}
            </span>
            {!portrait && video.series ? (
              <span className="cluster-chip !px-2 !py-0.5 !text-[9px] !tracking-[0.12em]">
                {seriesLabels[video.series] || video.series}
                {video.episode ? ` · EP ${video.episode}` : ""}
              </span>
            ) : null}
          </div>
          {portrait ? (
            <div className="absolute inset-x-0 bottom-0 space-y-1 p-1.5">
              <h3 className="font-display line-clamp-2 text-[13px] leading-snug text-gold-light">
                {video.title}
              </h3>
              <span className="btn-gold !gap-0.5 !px-1.5 !py-0.5 text-[8px] !tracking-[0.12em]">
                <PlayMark size={8} /> Watch
              </span>
            </div>
          ) : null}
        </div>
        {!portrait ? (
          <div className="flex items-center justify-between gap-2 px-2.5 py-2">
            <h3 className="font-display line-clamp-2 text-[13px] leading-snug text-gold-light">
              {video.title}
            </h3>
            <span className="btn-gold shrink-0 !gap-1 !px-2 !py-1 text-[8px] !tracking-[0.12em]">
              <PlayMark size={9} /> Watch
            </span>
          </div>
        ) : null}
      </Link>
    </article>
  );
}
