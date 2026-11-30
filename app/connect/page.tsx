import Image from "next/image";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/social-icons";
import { site } from "@/lib/content";

export const metadata = { title: "Connect" };

const doors = [
  {
    name: "YouTube",
    href: site.social.youtube,
    icon: YoutubeIcon,
    copy: "Subscribe — new films land here first.",
    cta: "Subscribe",
  },
  {
    name: "Instagram",
    href: site.social.instagram,
    icon: InstagramIcon,
    copy: "Follow @glrctech.ai for stories between the films.",
    cta: "Follow",
  },
  {
    name: "Facebook",
    href: site.social.facebook,
    icon: FacebookIcon,
    copy: "The long posts, the community, the same gold seal.",
    cta: "Like the page",
  },
];

export default function ConnectPage() {
  return (
    <div className="page-enter mx-auto max-w-5xl px-6 pt-28 pb-16">
      <p className="text-[11px] tracking-[0.28em] text-gold uppercase">Doors</p>
      <h1 className="font-display gold-text mt-3 text-4xl sm:text-6xl">
        Follow once. Enter everywhere.
      </h1>
      <p className="mt-4 max-w-xl text-muted">
        YouTube, Instagram, and Facebook — three doors into the same house.
        Cheatsheets and files live on Vault, free for every viewer.
      </p>

      <div className="mt-12 grid gap-5">
        {doors.map((door, index) => {
          const Icon = door.icon;
          return (
            <a
              key={door.name}
              href={door.href}
              target="_blank"
              rel="noreferrer"
              className="rise-in lift card-gold flex flex-col items-start gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="grid h-14 w-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold-light">
                <Icon />
              </div>
              <div className="flex-1">
                <p className="font-display text-2xl text-gold-light">{door.name}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{door.copy}</p>
              </div>
              <span className="btn-gold">{door.cta}</span>
            </a>
          );
        })}
      </div>

      <div className="rise-in relative mt-14 overflow-hidden rounded-[32px] border border-gold/20 p-8" style={{ animationDelay: "240ms" }}>
        <Image src="/brand/cover.webp" alt="" fill className="object-cover opacity-30" />
        <div className="relative">
          <p className="font-display text-2xl text-gold-light">Drop this URL in every description.</p>
          <p className="mt-2 text-sm text-muted">
            Viewers tap the site, watch the films, and follow GLRC.
          </p>
        </div>
      </div>
    </div>
  );
}
