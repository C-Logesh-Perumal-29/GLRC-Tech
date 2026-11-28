"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { Preloader } from "@/components/preloader";
import { ScrollTop } from "@/components/scroll-top";
import { Starfield } from "@/components/starfield";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const studio = path.startsWith("/studio");

  return (
    <>
      <Starfield />
      <div className="grain" />
      <div className="vignette" />
      {!studio ? <Preloader /> : null}
      {!studio ? <Nav /> : null}
      <main className="relative z-10 flex-1">{children}</main>
      {!studio ? <Footer /> : null}
      <ScrollTop />
    </>
  );
}
