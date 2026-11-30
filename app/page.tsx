import Image from "next/image";
import Link from "next/link";
import { ClusterPortals } from "@/components/cluster-pills";
import { Hero } from "@/components/hero";
import { VideoCard } from "@/components/video-card";
import { featuredVideos, site } from "@/lib/content";

export default function HomePage() {
  const featured = featuredVideos().slice(0, 8);
  const featuredFilms = featured.filter((video) => video.orientation === "landscape");
  const featuredShorts = featured.filter((video) => video.orientation === "portrait");

  return (
    <div className="page-enter">
      <Hero />

      <section className="rise-in mx-auto max-w-7xl px-6 py-20" style={{ animationDelay: "80ms" }}>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.28em] text-gold uppercase">Five worlds</p>
            <h2 className="font-display mt-2 text-3xl text-gold-light sm:text-5xl">
              Choose a cluster
            </h2>
          </div>
        </div>
        <ClusterPortals />
      </section>

      <section className="rise-in mx-auto max-w-7xl px-6 py-10" style={{ animationDelay: "140ms" }}>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-[11px] tracking-[0.28em] text-gold uppercase">Featured</p>
            <h2 className="font-display mt-2 text-3xl text-gold-light sm:text-4xl">
              Stories in orbit
            </h2>
          </div>
          <Link href="/watch" className="btn-ghost !py-2 text-[10px]">
            All films
          </Link>
        </div>
        <div className="space-y-10">
          {featuredFilms.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredFilms.map((video, i) => (
                <VideoCard key={video.slug} video={video} index={i} />
              ))}
            </div>
          ) : null}
          {featuredShorts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {featuredShorts.map((video, i) => (
                <VideoCard key={video.slug} video={video} index={i} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="rise-in mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 lg:grid-cols-2" style={{ animationDelay: "180ms" }}>
        <div className="relative">
          <div className="absolute -inset-6 rounded-[40px] bg-gold/10 blur-2xl" />
          <Image
            src="/brand/portrait.webp"
            alt="GLRC Tech creator"
            width={720}
            height={720}
            className="relative rounded-[36px] border border-gold/25 object-cover shadow-[0_30px_80px_rgba(0,0,0,0.45)] transition duration-700 hover:scale-[1.02]"
          />
        </div>
        <div>
          <p className="text-[11px] tracking-[0.28em] text-gold uppercase">The host</p>
          <h2 className="font-display mt-3 text-4xl text-gold-light">
            Temple light. Future tech.
          </h2>
          <p className="mt-5 text-base leading-8 text-muted">
            GLRC is a Tamil cinematic universe — AI explainers, cosmic science,
            village mystery, and family stories under one gold seal. Watch on
            YouTube, then follow the house on Instagram and Facebook.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about" className="btn-gold">
              Meet GLRC
            </Link>
            <a href={site.social.youtube} target="_blank" rel="noreferrer" className="btn-ghost">
              YouTube
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
