import type { MetadataRoute } from "next";
import { videos } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://glrc-tech.vercel.app";
  const pages = ["", "/watch", "/vault", "/about", "/connect"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));
  const films = videos.map((video) => ({
    url: `${base}/watch/${video.slug}`,
    lastModified: new Date(),
  }));
  return [...pages, ...films];
}
