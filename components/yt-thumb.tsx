"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { Video } from "@/lib/types";
import { youtubeThumbCandidates } from "@/lib/youtube";

function isPlaceholder(img: HTMLImageElement) {
  return img.naturalWidth > 0 && img.naturalWidth <= 120;
}

export function YtThumb({
  video,
  url,
  alt,
  sizes = "160px",
  className,
}: {
  video?: Video;
  url?: string;
  alt?: string;
  sizes?: string;
  className?: string;
}) {
  const source = url || video?.youtubeUrl || "";
  const candidates = useMemo(() => {
    const list = youtubeThumbCandidates(source);
    if (video?.slug) list.push(`/thumbs/${video.slug}.webp`);
    return list;
  }, [source, video?.slug]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [source]);

  const src = candidates[index];
  if (!src) return null;

  const next = () => {
    setIndex((current) => Math.min(current + 1, Math.max(candidates.length - 1, 0)));
  };

  return (
    <Image
      key={src}
      src={src}
      alt={alt || video?.title || ""}
      fill
      unoptimized
      sizes={sizes}
      className={className}
      onLoad={(event) => {
        if (isPlaceholder(event.currentTarget)) next();
      }}
      onError={next}
    />
  );
}
