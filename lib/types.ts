export type ClusterId =
  | "ai-tech"
  | "science-space"
  | "mystery-facts"
  | "business-finance"
  | "stories";

export type VideoFormat = "short" | "story";
export type Orientation = "portrait" | "landscape";
export type ResourceType = "pdf" | "docx" | "image" | "other";

export type Cluster = {
  id: ClusterId;
  label: string;
  tamil: string;
  blurb: string;
};

export type SiteConfig = {
  name: string;
  tagline: string;
  tamilTagline: string;
  description: string;
  youtubeChannelId: string;
  social: {
    youtube: string;
    instagram: string;
    facebook: string;
  };
  clusters: Cluster[];
};

export type Video = {
  slug: string;
  title: string;
  tamilTitle: string;
  description: string;
  cluster: ClusterId;
  format: VideoFormat;
  orientation: Orientation;
  series?: string;
  episode?: number;
  youtubeUrl: string;
  featured: boolean;
  order: number;
};

export type Resource = {
  id: string;
  title: string;
  description: string;
  videoSlug: string;
  cluster: ClusterId;
  type: ResourceType;
  file: string;
  mime: string;
};
