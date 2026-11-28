"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/content";

export function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <video
        className="absolute inset-0 h-full w-full object-cover opacity-55"
        autoPlay
        muted
        loop
        playsInline
        poster="/brand/cover.webp"
      >
        <source src="/video/hero.webm" type="video/webm" />
        <source src="/video/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/30 via-[#020617]/35 to-[#020617]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(212,175,55,0.18),transparent_42%),radial-gradient(circle_at_80%_40%,rgba(56,189,248,0.16),transparent_36%)]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-6 pb-20 pt-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-6 flex items-center gap-3">
            <Image src="/brand/logo.webp" alt="" width={56} height={56} className="floaty" />
            <span className="cluster-chip">
              <Sparkles size={12} /> {site.name}
            </span>
          </div>
          <h1 className="font-display gold-text text-4xl leading-[1.08] text-balance sm:text-6xl lg:text-7xl">
            {site.tagline}
          </h1>
          <p className="font-tamil mt-4 text-lg text-gold-light/80">{site.tamilTagline}</p>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
            {site.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/watch" className="btn-gold">
              Enter the universe <ArrowRight size={16} />
            </Link>
            <Link href="/connect" className="btn-ghost">
              Follow GLRC
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
