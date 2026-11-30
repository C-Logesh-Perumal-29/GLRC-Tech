import { ClusterPills, FormatPills } from "@/components/cluster-pills";
import { VideoCard } from "@/components/video-card";
import { WatchShelf } from "@/components/watch-shelf";
import { clusters, seriesLabels, videos } from "@/lib/content";
import type { ClusterId, Video } from "@/lib/types";

type Props = {
  searchParams: Promise<{ cluster?: string; series?: string; format?: string }>;
};

export const metadata = {
  title: "Watch",
};

function heading(clusterLabel?: string, format?: string) {
  if (clusterLabel) return clusterLabel;
  if (format === "short") return "Shorts";
  if (format === "video") return "Videos";
  return "Watch";
}

function Grid({
  items,
  portrait,
}: {
  items: Video[];
  portrait: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div
      className={
        portrait
          ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
          : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      }
    >
      {items.map((video, i) => (
        <VideoCard key={video.slug} video={video} index={i} />
      ))}
    </div>
  );
}

export default async function WatchPage({ searchParams }: Props) {
  const params = await searchParams;
  const cluster = clusters.find((item) => item.id === params.cluster);
  const series = params.series;
  const format = params.format === "short" || params.format === "video" ? params.format : undefined;

  const list = videos.filter((video) => {
    if (cluster && video.cluster !== cluster.id) return false;
    if (series && video.series !== series) return false;
    if (format === "short" && video.orientation !== "portrait") return false;
    if (format === "video" && video.orientation !== "landscape") return false;
    return true;
  });

  const films = list.filter((video) => video.orientation === "landscape");
  const shorts = list.filter((video) => video.orientation === "portrait");

  const seriesOnPage = [
    ...new Set(list.map((video) => video.series).filter(Boolean)),
  ] as string[];

  const queryBase = {
    cluster: cluster?.id,
    format,
  };

  const shelves =
    !format && !cluster && !series
      ? clusters
          .map((item) => ({
            ...item,
            films: shorts.filter((video) => video.cluster === item.id),
          }))
          .filter((item) => item.films.length > 0)
      : [];

  return (
    <div className="page-enter mx-auto max-w-7xl px-6 pt-24 pb-16">
      <p className="text-[11px] tracking-[0.28em] text-gold uppercase">Universe</p>
      <h1 className="font-display gold-text mt-2 text-4xl sm:text-5xl">
        {heading(cluster?.label, format)}
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        {cluster?.blurb ||
          "GLRC films and shorts, lined up the way they play on YouTube. Tap a card to watch it here."}
      </p>
      <div className="sticky top-16 z-30 -mx-6 mt-6 space-y-3 border-y border-gold/10 bg-[#020617]/75 px-6 py-3 backdrop-blur-xl">
        <FormatPills active={format} cluster={cluster?.id} series={series} />
        <ClusterPills active={cluster?.id as ClusterId | undefined} format={format} series={series} />
      </div>

      {(cluster || series) && (seriesOnPage.length > 1 || series) ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {seriesOnPage.map((id) => {
            const search = new URLSearchParams();
            if (queryBase.cluster) search.set("cluster", queryBase.cluster);
            if (queryBase.format) search.set("format", queryBase.format);
            search.set("series", id);
            return (
              <a
                key={id}
                href={`/watch?${search.toString()}`}
                className={`cluster-chip ${series === id ? "!border-gold !bg-gold/15" : ""}`}
              >
                {seriesLabels[id] || id}
              </a>
            );
          })}
        </div>
      ) : null}

      {format !== "short" && films.length > 0 ? (
        <section className="mt-12">
          {format !== "video" ? (
            <div className="mb-5">
              <h2 className="font-display text-2xl text-gold-light">Videos</h2>
            </div>
          ) : null}
          <Grid items={films} portrait={false} />
        </section>
      ) : null}

      {format !== "video" && shelves.length > 0
        ? shelves.map((shelf) => (
            <div key={shelf.id} className="mt-12">
              <WatchShelf
                title={shelf.label}
                count={shelf.films.length}
                href={`/watch?cluster=${shelf.id}&format=short`}
              >
                {shelf.films.map((video, i) => (
                  <VideoCard key={video.slug} video={video} index={i} />
                ))}
              </WatchShelf>
            </div>
          ))
        : null}

      {format !== "video" && shelves.length === 0 && shorts.length > 0 ? (
        <section className="mt-14">
          {format !== "short" ? (
            <div className="mb-5">
              <h2 className="font-display text-2xl text-gold-light">Shorts</h2>
            </div>
          ) : null}
          <Grid items={shorts} portrait />
        </section>
      ) : null}

      {list.length === 0 ? (
        <p className="mt-16 text-center text-muted">
          This cluster is warming up. New films land here first.
        </p>
      ) : null}
    </div>
  );
}
