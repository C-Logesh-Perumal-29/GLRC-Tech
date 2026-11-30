import Image from "next/image";
import Link from "next/link";
import { clusters, site } from "@/lib/content";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="page-enter mx-auto max-w-6xl px-6 pt-28 pb-16">
      <p className="text-[11px] tracking-[0.28em] text-gold uppercase">The house</p>
      <h1 className="font-display gold-text mt-3 text-4xl sm:text-6xl">
        {site.tagline}
      </h1>
      <p className="font-tamil mt-4 text-lg text-gold-light/80">{site.tamilTagline}</p>
      <p className="mt-3 max-w-2xl text-sm tracking-[0.04em] text-gold/80 uppercase">
        Learn something new. Discover something amazing.
      </p>

      <div className="rise-in mt-12 grid items-center gap-10 lg:grid-cols-2">
        <Image
          src="/brand/portrait.webp"
          alt="GLRC Tech"
          width={800}
          height={800}
          className="rounded-[36px] border border-gold/25 transition duration-700 hover:scale-[1.02]"
        />
        <div className="space-y-5 text-base leading-8 text-muted">
          <p>
            Welcome to GLRC Tech. Pudhu pudhu vishayangalai therinjikalaam —
            interesting facts discover pannalaam. Five worlds live under one gold
            seal: AI & Tech, Science & Space, Mystery & Facts, Business &
            Finance, and Stories & More.
          </p>
          <p>
            Shorts and long films, in Tamil, English, and Thanglish. AI tools,
            science, mystery, money, and useful knowledge — ellame unga kitta
            kondu vara porom. Subscribe, join the family, and explore beyond the
            ordinary.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={site.social.youtube} className="btn-gold" target="_blank" rel="noreferrer">
              Subscribe
            </a>
            <Link href="/connect" className="btn-ghost">
              All doors
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {clusters.map((cluster, index) => (
          <Link
            key={cluster.id}
            href={`/watch?cluster=${cluster.id}`}
            className="rise-in lift card-gold rounded-3xl p-5"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <p className="font-display text-lg text-gold-light">{cluster.label}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{cluster.blurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
