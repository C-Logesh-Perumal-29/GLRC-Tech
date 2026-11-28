import type { Metadata } from "next";
import { Cinzel, Outfit, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/content";
import { SiteChrome } from "@/components/site-chrome";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const tamil = Noto_Sans_Tamil({
  variable: "--font-tamil",
  subsets: ["tamil"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://glrc-tech.vercel.app"),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ["/brand/cover.webp"],
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cinzel.variable} ${outfit.variable} ${tamil.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-navy text-ink">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
