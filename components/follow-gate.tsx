"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { site } from "@/lib/content";
import { InstagramIcon, YoutubeIcon } from "@/components/social-icons";

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function FollowGate({ open, onClose, onConfirm }: Props) {
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState<"yt" | "ig" | null>(null);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setOpened(null);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-label="Close"
          />
          <motion.div
            className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-gold/30 bg-[#07111f] p-6 shadow-[0_0_80px_rgba(212,175,55,0.18)] sm:p-8"
            initial={{ y: 30, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-gold/20 blur-3xl" />
            <div className="relative grid place-items-center">
              <Image src="/brand/logo.webp" alt="" width={72} height={72} />
              <p className="font-display mt-4 text-center text-2xl text-gold-light">
                Unlock the Vault
              </p>
              <p className="mt-2 max-w-sm text-center text-sm text-muted">
                Follow GLRC on YouTube or Instagram — either one opens every
                PDF, note and wallpaper.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a
                href={site.social.youtube}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpened("yt")}
                className="btn-gold"
              >
                <YoutubeIcon /> Subscribe
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpened("ig")}
                className="btn-ghost"
              >
                <InstagramIcon /> Follow
              </a>
            </div>

            <button
              onClick={confirm}
              disabled={busy}
              className="mt-4 w-full rounded-full border border-white/10 px-4 py-3 text-xs tracking-[0.18em] uppercase text-ink/90 transition hover:border-gold/50 disabled:opacity-50"
            >
              {busy
                ? "Opening the door…"
                : opened
                  ? "I've subscribed / followed — unlock"
                  : "I've already subscribed or followed"}
            </button>
            <p className="mt-3 text-center text-[11px] leading-5 text-muted">
              We trust you. One follow keeps the vault open on this browser for
              a year.
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
