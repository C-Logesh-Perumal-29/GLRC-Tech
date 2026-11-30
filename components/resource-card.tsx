"use client";

import { Download, FileText, ImageIcon } from "lucide-react";
import type { Resource } from "@/lib/types";
import { getCluster, getVideo } from "@/lib/content";

const icons = {
  pdf: FileText,
  docx: FileText,
  image: ImageIcon,
  other: FileText,
};

const typeLabel: Record<Resource["type"], string> = {
  pdf: "PDF",
  docx: "Word",
  image: "Image",
  other: "File",
};

export function ResourceCard({
  resource,
  index = 0,
}: {
  resource: Resource;
  index?: number;
}) {
  const cluster = getCluster(resource.cluster);
  const video = resource.videoSlug ? getVideo(resource.videoSlug) : null;
  const Icon = icons[resource.type] || FileText;
  const href = `/api/download?id=${encodeURIComponent(resource.id)}`;

  return (
    <article
      className="rise-in lift card-gold flex flex-col overflow-hidden rounded-3xl"
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      {resource.type === "image" ? (
        <div className="relative aspect-[16/10] bg-navy">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${href}&preview=1`}
            alt=""
            className="h-full w-full object-cover transition duration-700 hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3 p-5 pb-0">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-gold/25 bg-gold/10 text-gold-light">
            <Icon size={18} />
          </div>
          <span className="cluster-chip">{typeLabel[resource.type]}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {resource.type === "image" ? (
          <span className="cluster-chip w-fit">{typeLabel[resource.type]}</span>
        ) : null}
        <h3 className="font-display mt-3 text-xl text-gold-light">{resource.title}</h3>
        {resource.description ? (
          <p className="mt-2 flex-1 text-sm leading-6 text-muted">{resource.description}</p>
        ) : (
          <div className="flex-1" />
        )}
        <p className="mt-3 text-[11px] tracking-[0.16em] text-gold/80 uppercase">
          {cluster?.label}
          {video ? ` · ${video.title}` : ""}
        </p>
        <a href={href} className="btn-gold mt-5 w-full" download>
          <Download size={14} />
          Download
        </a>
      </div>
    </article>
  );
}
