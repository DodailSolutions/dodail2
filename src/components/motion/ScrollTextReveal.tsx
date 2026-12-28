"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

interface ScrollTextRevealProps {
  text: string;
  className?: string;
  as?: "p" | "h2" | "h3" | "span";
  /** Maximum stagger step per word in ms (capped so long paragraphs still finish briskly). */
  stepMs?: number;
}

/**
 * Editorial word-by-word on-scroll text reveal.
 * Uses IntersectionObserver + GPU opacity/transform only; honors prefers-reduced-motion.
 * Do not use on above-the-fold Hero H1 so LCP stays immediate.
 */
export function ScrollTextReveal({ text, className, as: Tag = "p", stepMs = 24 }: ScrollTextRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  const words = text.split(/\s+/).filter(Boolean);
  const visible = reduced || shown;

  return (
    <Tag ref={ref as React.RefObject<never>} className={cn("inline-block", className)}>
      {words.map((word, idx) => {
        const delay = Math.min(idx * stepMs, 420);
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
            <span
              className="inline-block transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] will-change-transform"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 110%, 0)",
                transitionDelay: reduced ? "0ms" : `${delay}ms`,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
