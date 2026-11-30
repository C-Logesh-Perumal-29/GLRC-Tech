"use client";

import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/lib/content";

const links = [
  { href: "/", label: "Home" },
  { href: "/watch", label: "Watch" },
  { href: "/vault", label: "Vault" },
  { href: "/about", label: "About" },
  { href: "/connect", label: "Connect" },
];

export function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <motion.header
      className={`fixed top-0 right-0 left-0 z-50 transition-all ${
        scrolled || open
          ? "border-b border-gold/15 bg-[#020617]/80 backdrop-blur-xl"
          : "bg-transparent"
      }`}
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/brand/logo.webp" alt="GLRC" width={42} height={42} />
          <span className="font-display hidden text-sm tracking-[0.28em] text-gold-light uppercase sm:block">
            {site.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? path === "/"
                : path === link.href || path.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] tracking-[0.22em] uppercase transition duration-300 ${
                  active ? "text-gold-light" : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <a href={site.social.youtube} target="_blank" rel="noreferrer" className="btn-gold !px-4 !py-2 text-[10px]">
            Subscribe
          </a>
          <button
            className="grid h-10 w-10 place-items-center rounded-full border border-gold/25 text-gold-light md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="menu-drop border-t border-gold/10 px-6 py-5 md:hidden">
          <div className="grid gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="soft-link text-sm tracking-[0.18em] text-gold-light uppercase"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </motion.header>
  );
}
