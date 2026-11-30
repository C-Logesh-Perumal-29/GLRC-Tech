import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VideoCard } from "@/components/video-card";
import { YoutubeEmbed } from "@/components/youtube-embed";
import {
  getCluster,
  getVideo,
  relatedVideos,
  seriesLabels,
  thumbnailPath,
  videos,
} from "@/lib/content";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return videos.map((video) => ({ slug: video.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const video = getVideo(slug);
  if (!video) return { title: "Watch" };

  return {
    title: video.title,
    description: video.description,
    openGraph: {
      title: video.title,
      description: video.description,
      images: [thumbnailPath(video)],
    },
  };
}

export default async function WatchFilmPage({ params }: Props) {
  const { slug } = await params;
  const video = getVideo(slug);
  if (!video) notFound();

  const cluster = getCluster(video.cluster);
  const portrait = video.orientation === "portrait";
  const related = relatedVideos(video, 10);
  const relatedFilms = related.filter((item) => item.orientation === "landscape");
  const relatedShorts = related.filter((item) => item.orientation === "portrait");

  return (
    <div className="page-enter mx-auto max-w-7xl px-6 pt-28 pb-16">
      <Link
        href="/watch"
        className="soft-link inline-flex items-center gap-2 text-[11px] tracking-[0.22em] text-gold uppercase"
      >
        <ArrowLeft size={14} /> All films
      </Link>

      <div className={`rise-in mt-8 ${portrait ? "mx-auto max-w-[380px]" : "mx-auto max-w-5xl"}`}>
        <YoutubeEmbed
          url={video.youtubeUrl}
          title={video.title}
          portrait={portrait}
        />
      </div>

      <div
        className={`rise-in mt-8 ${portrait ? "mx-auto max-w-[380px]" : "mx-auto max-w-5xl"}`}
        style={{ animationDelay: "90ms" }}
      >
        <div className="flex flex-wrap gap-2">
          {cluster ? <span className="cluster-chip">{cluster.label}</span> : null}
          {video.series ? (
            <span className="cluster-chip">
              {seriesLabels[video.series] || video.series}
              {video.episode ? ` · EP ${video.episode}` : ""}
            </span>
          ) : null}
        </div>
        <h1 className="font-display gold-text mt-4 text-3xl sm:text-5xl">
          {video.title}
        </h1>
        {video.tamilTitle ? (
          <p className="font-tamil mt-3 text-base text-muted">{video.tamilTitle}</p>
        ) : null}
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          {video.description}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={video.youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-gold !px-4 !py-2 text-[10px]"
          >
            <ExternalLink size={14} /> YouTube
          </a>
          <Link href="/watch" className="btn-ghost !px-4 !py-2 text-[10px]">
            Back to Watch
          </Link>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="rise-in mt-16 space-y-10" style={{ animationDelay: "140ms" }}>
          <h2 className="font-display text-2xl text-gold-light">More from this world</h2>
          {relatedFilms.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedFilms.map((item, i) => (
                <VideoCard key={item.slug} video={item} index={i} />
              ))}
            </div>
          ) : null}
          {relatedShorts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {relatedShorts.map((item, i) => (
                <VideoCard key={item.slug} video={item} index={i} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
