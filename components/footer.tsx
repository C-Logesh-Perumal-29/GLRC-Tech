import Image from "next/image";
import Link from "next/link";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/social-icons";
import { site } from "@/lib/content";

export function Footer() {
  return (
    <footer className="relative z-10 mt-20 border-t border-gold/15">
      <div className="gold-line" />
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/brand/logo.webp" alt="" width={48} height={48} />
            <div>
              <p className="font-display text-gold-light tracking-[0.2em] uppercase">
                {site.name}
              </p>
              <p className="font-tamil text-xs text-muted">{site.tamilTagline}</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-7 text-muted">
            {site.description}
          </p>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.22em] text-gold uppercase">Universe</p>
          <div className="mt-4 grid gap-2 text-sm text-muted">
            <Link href="/watch" className="soft-link">Watch</Link>
            <Link href="/vault" className="soft-link">Vault</Link>
            <Link href="/about" className="soft-link">About</Link>
            <Link href="/connect" className="soft-link">Connect</Link>
          </div>
        </div>
        <div>
          <p className="text-[11px] tracking-[0.22em] text-gold uppercase">Follow</p>
          <div className="mt-4 flex gap-3">
            <a
              href={site.social.youtube}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/25 text-gold-light transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold/10"
              aria-label="YouTube"
            >
              <YoutubeIcon />
            </a>
            <a
              href={site.social.instagram}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/25 text-gold-light transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold/10"
              aria-label="Instagram"
            >
              <InstagramIcon />
            </a>
            <a
              href={site.social.facebook}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/25 text-gold-light transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold/10"
              aria-label="Facebook"
            >
              <FacebookIcon />
            </a>
          </div>
        </div>
      </div>
      <p className="pb-8 text-center text-[11px] tracking-[0.18em] text-muted uppercase">
        © {new Date().getFullYear()} GLRC Tech · Explore beyond the ordinary
      </p>
    </footer>
  );
}
