"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

export function WatchShelf({
  title,
  count,
  href,
  children,
}: {
  title: string;
  count: number;
  href: string;
  children: React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const move = (direction: -1 | 1) => {
    const node = scroller.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.max(node.clientWidth * 0.8, 220), behavior: "smooth" });
  };

  return (
    <section className="rise-in">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-gold-light">{title}</h2>
          <p className="mt-1 text-sm text-muted">{count} shorts</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={href} className="cluster-chip">
            All
          </Link>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold-light transition hover:border-gold hover:bg-gold/10"
            onClick={() => move(-1)}
            aria-label={`Scroll ${title} back`}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold-light transition hover:border-gold hover:bg-gold/10"
            onClick={() => move(1)}
            aria-label={`Scroll ${title} forward`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div ref={scroller} className="watch-shelf mt-4">
        {children}
      </div>
    </section>
  );
}
