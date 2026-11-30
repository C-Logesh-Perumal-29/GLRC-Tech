"use client";

import Link from "next/link";
import { clusters } from "@/lib/content";
import type { ClusterId } from "@/lib/types";

function watchHref(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/watch?${query}` : "/watch";
}

export function ClusterPills({
  active,
  format,
  series,
}: {
  active?: string;
  format?: string;
  series?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={watchHref({ format, series })}
        className={`cluster-chip ${!active ? "!border-gold !bg-gold/15" : ""}`}
      >
        All
      </Link>
      {clusters.map((cluster) => (
        <Link
          key={cluster.id}
          href={watchHref({ cluster: cluster.id, format, series })}
          className={`cluster-chip ${
            active === cluster.id ? "!border-gold !bg-gold/15" : ""
          }`}
        >
          {cluster.label}
        </Link>
      ))}
    </div>
  );
}

export function FormatPills({
  active,
  cluster,
  series,
}: {
  active?: string;
  cluster?: string;
  series?: string;
}) {
  const chips = [
    { id: undefined, label: "All" },
    { id: "video", label: "Videos" },
    { id: "short", label: "Shorts" },
  ] as const;

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.label}
          href={watchHref({ cluster, series, format: chip.id })}
          className={`cluster-chip ${
            active === chip.id || (!active && !chip.id) ? "!border-gold !bg-gold/15" : ""
          }`}
        >
          {chip.label}
        </Link>
      ))}
    </div>
  );
}

export function ClusterPortals() {
  const art: Record<ClusterId, string> = {
    "ai-tech": "from-cyan/30 to-gold/10",
    "science-space": "from-indigo-500/30 to-gold/10",
    "mystery-facts": "from-rose-700/30 to-gold/10",
    "business-finance": "from-emerald-600/20 to-gold/10",
    stories: "from-amber-500/25 to-gold/10",
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {clusters.map((cluster, index) => (
        <Link
          key={cluster.id}
          href={`/watch?cluster=${cluster.id}`}
          className="rise-in lift card-gold group relative overflow-hidden rounded-3xl p-5"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <div
            className={`absolute inset-0 bg-gradient-to-br ${art[cluster.id]} opacity-70 transition group-hover:opacity-100`}
          />
          <div className="relative">
            <p className="font-display text-xl text-gold-light">{cluster.label}</p>
            <p className="font-tamil mt-1 text-xs text-muted">{cluster.tamil}</p>
            <p className="mt-3 text-sm leading-6 text-muted">{cluster.blurb}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
