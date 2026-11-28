import siteData from "@/content/site.json";
import videosData from "@/content/videos.json";
import resourcesData from "@/content/resources.json";
import type { Cluster, ClusterId, Resource, SiteConfig, Video } from "@/lib/types";
import { youtubeThumb } from "@/lib/youtube";

export { youtubeEmbed, youtubeId, youtubeThumb } from "@/lib/youtube";

export const site = siteData as SiteConfig;
export const videos = (videosData as Video[]).slice().sort((a, b) => b.order - a.order);
export const resources = resourcesData as Resource[];

export const clusters: Cluster[] = site.clusters;

export function getVideo(slug: string) {
  return videos.find((video) => video.slug === slug);
}

export function getCluster(id: ClusterId) {
  return clusters.find((cluster) => cluster.id === id);
}

export function videosByCluster(id: ClusterId) {
  return videos.filter((video) => video.cluster === id);
}

export function featuredVideos() {
  return videos.filter((video) => video.featured);
}

export function relatedVideos(video: Video, limit = 4) {
  const seriesMates = video.series
    ? videos.filter((item) => item.series === video.series && item.slug !== video.slug)
    : [];
  const clusterMates = videos.filter(
    (item) =>
      item.cluster === video.cluster &&
      item.slug !== video.slug &&
      !seriesMates.some((mate) => mate.slug === item.slug),
  );
  return [...seriesMates, ...clusterMates].slice(0, limit);
}

export function resourcesForVideo(slug: string) {
  return resources.filter((resource) => resource.videoSlug === slug);
}

export function thumbnailPath(video: Video) {
  return youtubeThumb(video.youtubeUrl, "hqdefault") || `/thumbs/${video.slug}.webp`;
}

export function watchHref(video: Video) {
  return `/watch/${video.slug}`;
}

export const seriesLabels: Record<string, string> = {
  "internet-illaya": "Internet Illaya",
  "underwater-city": "Underwater City",
  "last-attendance": "The Last Attendance",
  "fox-rabbit": "Fox & Rabbit",
  "naalai-paarkkalaam": "Naalai Paarkkalaam",
  "last-message": "The Last Message",
  "shadow-alive": "The Living Shadow",
  aadhira: "Aadhira",
  "computer-vision": "Computer Vision",
  "computer-vision-shorts": "Computer Vision Shorts",
  "paavathin-nizhal": "Paavathin Nizhal",
  "anu-kaaran": "Anu & Kaaran",
  "seventh-door": "The Seventh Door",
  "frozen-time": "11:59",
};
