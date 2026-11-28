"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";

export function Preloader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("glrc-preloader") === "done") return;
    setShow(true);
    const timer = window.setTimeout(() => {
      sessionStorage.setItem("glrc-preloader", "done");
      setShow(false);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center bg-[#020617]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="relative grid place-items-center">
            <motion.div
              className="absolute h-56 w-56 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(212,175,55,0.28), transparent 68%)",
              }}
              animate={{ scale: [0.8, 1.15, 0.9], opacity: [0.4, 0.9, 0.5] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image
                src="/brand/logo.webp"
                alt="GLRC"
                width={148}
                height={148}
                priority
                className="drop-shadow-[0_0_30px_rgba(212,175,55,0.55)]"
              />
            </motion.div>
            <motion.p
              className="font-display mt-6 text-xs tracking-[0.5em] text-gold-light uppercase"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              Explore Beyond
            </motion.p>
            <motion.div
              className="mt-6 h-px w-40 overflow-hidden bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="shimmer h-full w-full" />
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
