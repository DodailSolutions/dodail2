"use client";

import React, { useRef, useState } from "react";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { SpotlightCard } from "../SpotlightCard";
import { Eyebrow, sectionPad } from "../homeUi";

const TESTIMONIALS = [
  {
    quote:
      "Dodail automated our lead follow-up and we now get 3x more patient enquiries with less manual work.",
    author: "Dr. Priya S.",
    role: "Dental Clinic, Hyderabad",
    avatar: "P",
    avatarBg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  },
  {
    quote:
      "The custom software built by Dodail has saved us hours every day and made our operations much smoother.",
    author: "Rohit K.",
    role: "Manufacturing Business",
    avatar: "R",
    avatarBg: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  },
  {
    quote:
      "Our e-commerce sales grew 2.5x in 6 months with their digital marketing and automation systems.",
    author: "Ananya M.",
    role: "DTC Brand, India",
    avatar: "A",
    avatarBg: "bg-[#FA5B0F]/20 text-[#FA5B0F] border-[#FA5B0F]/30",
  },
];

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current;
    const wrapped = (index + TESTIMONIALS.length) % TESTIMONIALS.length;
    setCurrentIndex(wrapped);
    if (!el) return;
    const child = el.children[wrapped] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft, behavior: "smooth" });
    }
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i] as HTMLElement;
      const dist = Math.abs(child.offsetLeft - el.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    if (closest !== currentIndex) setCurrentIndex(closest);
  };

  const prev = () => scrollToSlide(currentIndex - 1);
  const next = () => scrollToSlide(currentIndex + 1);

  const renderCard = (item: (typeof TESTIMONIALS)[number], idx: number, extraClass = "") => (
    <SpotlightCard
      key={idx}
      spotlightColor="rgba(250, 91, 15, 0.1)"
      className={`p-7 sm:p-8 rounded-2xl bg-[var(--surface-translucent)] border border-border-token hover:border-[#FA5B0F]/40 flex flex-col justify-between transition duration-300 group ${extraClass}`}
    >
      <div className="space-y-4">
        {/* 5 Stars */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 text-[#FFB547] fill-[#FFB547]" />
            ))}
          </div>
          <Quote className="w-4 h-4 text-fg-muted/40" aria-hidden="true" />
        </div>

        <p className="text-base sm:text-lg text-fg leading-relaxed italic">
          &ldquo;{item.quote}&rdquo;
        </p>
      </div>

      {/* Author Row */}
      <div className="flex items-center gap-3.5 pt-6 mt-6 border-t border-border-token">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border ${item.avatarBg}`}
        >
          {item.avatar}
        </div>
        <div>
          <h3 className="text-sm font-bold text-fg group-hover:text-[#FA5B0F] transition">
            {item.author}
          </h3>
          <p className="text-xs text-fg-muted font-mono">{item.role}</p>
        </div>
      </div>
    </SpotlightCard>
  );

  return (
    <section aria-labelledby="testimonials-title" className={`relative ${sectionPad} bg-bg`}>
      <div className="mx-auto max-w-7xl">
        {/* Header with Navigation Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <Eyebrow>CLIENT TESTIMONIALS</Eyebrow>
            <h2 id="testimonials-title" className="section-title-clamp mt-4 text-fg">
              Real businesses. Real results.
            </h2>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <span className="mr-1 font-mono text-xs tabular-nums text-fg-muted">
              {String(currentIndex + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={prev}
              className="w-10 h-10 rounded-full border border-border-token bg-[var(--surface-translucent)] hover:bg-[var(--surface-translucent-2)] hover:border-border-token flex items-center justify-center text-fg-muted hover:text-fg transition"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="w-10 h-10 rounded-full border border-border-token bg-[var(--surface-translucent)] hover:bg-[var(--surface-translucent-2)] hover:border-border-token flex items-center justify-center text-fg-muted hover:text-fg transition"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile & Tablet (< lg): 1-per-slide Swipeable Carousel */}
        <div className="lg:hidden">
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            role="region"
            aria-roledescription="carousel"
            aria-label="Client testimonials"
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TESTIMONIALS.map((item, idx) => renderCard(item, idx, "w-full shrink-0 snap-center"))}
          </div>

          {/* Dot Indicators */}
          <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Testimonial slides">
            {TESTIMONIALS.map((item, i) => (
              <button
                key={item.author}
                type="button"
                role="tab"
                aria-selected={currentIndex === i}
                aria-label={`Show testimonial from ${item.author}`}
                onClick={() => scrollToSlide(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === i ? "w-7 bg-[#FA5B0F]" : "w-2 bg-fg-muted/30 hover:bg-fg-muted/60"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop (lg+): 3 Testimonial Cards */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item, idx) => renderCard(item, idx))}
        </div>
      </div>
    </section>
  );
}
