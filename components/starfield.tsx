"use client";

import { useEffect, useRef } from "react";

export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random(),
      s: 0.4 + Math.random() * 1.6,
    }));

    let frame = 0;
    let raf = 0;

    const draw = () => {
      const { innerWidth: w, innerHeight: h } = window;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (const star of stars) {
        const twinkle = 0.35 + Math.abs(Math.sin(frame / 40 + star.z * 8)) * 0.65;
        ctx.fillStyle =
          star.z > 0.82
            ? `rgba(245, 215, 110, ${twinkle})`
            : `rgba(210, 228, 255, ${twinkle * 0.85})`;
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.s, 0, Math.PI * 2);
        ctx.fill();
        star.y -= 0.00018 + star.z * 0.00025;
        if (star.y < 0) star.y = 1;
      }
      frame += 1;
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-0 opacity-70"
      aria-hidden
    />
  );
}
