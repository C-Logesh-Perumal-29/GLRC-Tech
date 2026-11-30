"use client";

import { ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";

export function ScrollTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 280);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="rise-in fixed right-5 bottom-6 z-[60] grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-[#020617]/90 text-gold-light shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-gold hover:bg-gold/15"
    >
      <ChevronUp size={22} />
    </button>
  );
}
