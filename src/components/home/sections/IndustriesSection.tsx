"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Check, Factory, ShoppingBag, Stethoscope } from "lucide-react";
import { IndustryKey } from "@/components/3d/3DTypes";
import { publishSceneStep } from "@/components/3d/OperationsCanvasHost";
import { Eyebrow, Zone, sectionPad } from "../homeUi";
import { fill } from "@/lib/utils";
import { useHomeContent } from "../HomeContentContext";
import { SpotlightCard } from "../SpotlightCard";

const icons: Record<IndustryKey, React.ComponentType<{ className?: string }>> = {
  dental: Stethoscope,
  "real-estate": Building2,
  manufacturing: Factory,
  ecommerce: ShoppingBag,
};

interface Props {
  active: IndustryKey;
  onActive: (k: IndustryKey) => void;
  webgl: boolean;
}

/** Interactive tabbed industry showcase: switching tabs morphs the 3D particle cluster in place. */
export function IndustriesSection({ active, onActive, webgl }: Props) {
  const section = useHomeContent().content.industries;
  const industries = section.items;
  const Icon = icons[active];
  const current = industries.find((i) => i.key === active) ?? industries[0];

  // Play the workflow: step 1 -> 4, highlighted in the 3D icons, the caption and the
  // numbered list. Runs only while the section is on screen; never for reduced motion.
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [play, setPlay] = useState<{ key: IndustryKey; step: number }>({ key: active, step: 0 });
  const [pinnedStep, setPinnedStep] = useState<number | null>(null);
  const step = pinnedStep ?? (play.key === active ? play.step : 0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || pinnedStep !== null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setPlay((prev) => (prev.key === active ? { key: active, step: (prev.step + 1) % 4 } : { key: active, step: 1 })),
      2000
    );
    return () => window.clearInterval(id);
  }, [inView, active, pinnedStep]);

  useEffect(() => {
    publishSceneStep(step);
  }, [step]);

  const selectIndustry = (key: IndustryKey) => {
    setPinnedStep(null);
    setPlay({ key, step: 0 });
    onActive(key);
  };

  return (
    <section ref={sectionRef} id="industries" aria-labelledby="industries-title" className={`relative ${sectionPad}`}>
      <div className="mx-auto max-w-7xl">
        {/* Balanced 12-col header */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end mb-8 sm:mb-10">
          <div className="lg:col-span-7">
            <Eyebrow tone="orange">{section.eyebrow}</Eyebrow>
            <h2 id="industries-title" className="section-title-clamp mt-4 text-fg">
              {section.title}
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-fg-muted">
            {section.description}
          </p>
        </div>

        {/* Industry Selector Tabs: scrollable on mobile, full-width 4-col bar on desktop */}
        <div
          role="tablist"
          aria-label="Industries on this page"
          className="-mx-5 mb-8 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-3 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {industries.map((ind) => {
            const on = ind.key === active;
            const I = icons[ind.key];
            return (
              <button
                key={ind.key}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`industry-panel-${ind.key}`}
                onClick={() => selectIndustry(ind.key)}
                className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-5 py-3 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  on
                    ? "border-[#FA5B0F] bg-[#FA5B0F] text-white shadow-[0_6px_24px_-6px_rgba(250,91,15,0.55)]"
                    : "border-border-strong bg-surface/60 text-fg-muted hover:border-[#FA5B0F]/60 hover:text-fg"
                }`}
              >
                <I className="h-4 w-4" />
                {ind.label}
              </button>
            );
          })}
        </div>

        {/* Single-Viewport Balanced 2-Column Showcase */}
        <div
          id={`industry-panel-${current.key}`}
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
        >
          {/* Left Column: Framed 3D Particle Workflow Stage */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-border-token bg-surface/40 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 text-xs font-mono">
              <span
                className="font-semibold uppercase tracking-wider text-[var(--pc)] light:text-[color-mix(in_srgb,var(--pc)_80%,#0F172A)]"
                style={{ "--pc": current.accent } as React.CSSProperties}
              >
                {current.label} Workflow
              </span>
              <span className="text-fg-muted tabular-nums">
                Step 0{step + 1} / 04
              </span>
            </div>

            <Zone phase="industries" className="my-2 h-[220px] sm:h-[280px] lg:h-[340px]">
              {!webgl && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-border-strong bg-surface shadow-inner">
                  <Icon className="h-20 w-20 text-[#27D3C2]" />
                </div>
              )}
            </Zone>

            {/* Step Progress Bar + Live Caption */}
            <div className="space-y-2.5 pt-3 border-t border-border-token">
              <div className="grid grid-cols-4 gap-1.5">
                {current.steps.map((s, n) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPinnedStep(n)}
                    aria-label={`Highlight step ${n + 1}: ${s}`}
                    className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      background: n === step ? current.accent : "var(--border-strong)",
                      opacity: n === step ? 1 : 0.45,
                    }}
                  />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-fg-muted truncate" aria-live="polite">
                <span className="font-mono text-fg mr-1.5">0{step + 1}.</span>
                <span key={`${active}-${step}`} className="text-fg font-medium">{current.steps[step]}</span>
              </p>
            </div>
          </div>

          {/* Right Column: Active Industry Detail Card */}
          <SpotlightCard
            spotlightColor="rgba(250, 91, 15, 0.08)"
            className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-border-token bg-surface p-6 sm:p-8 lg:p-10"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[var(--pc)] light:text-[color-mix(in_srgb,var(--pc)_80%,#0F172A)]"
                  style={{ "--pc": current.accent } as React.CSSProperties}
                >
                  {current.label}
                </span>
                <span className="text-xs font-mono text-fg-muted">4-Step Autonomous Loop</span>
              </div>

              <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-fg leading-snug">
                {current.headline}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-fg-muted">{current.desc}</p>

              {/* Interactive 4-Step Workflow Grid */}
              <div className="mt-7">
                <h4 className="text-xs font-mono font-medium uppercase tracking-[0.16em] text-fg-muted">
                  {section.workflowLabel}
                </h4>
                <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {current.steps.map((s, n) => {
                    const playing = n === step;
                    return (
                      <li key={s}>
                        <button
                          type="button"
                          onClick={() => setPinnedStep(n)}
                          onMouseEnter={() => setPinnedStep(n)}
                          onMouseLeave={() => setPinnedStep(null)}
                          className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition-all duration-200 cursor-pointer ${
                            playing
                              ? "border-[#FA5B0F]/50 bg-[#FA5B0F]/[0.07] text-fg font-medium"
                              : "border-border-token bg-bg/40 text-fg-muted hover:border-border-strong hover:text-fg"
                          }`}
                        >
                          <span
                            className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-mono tabular-nums transition-all"
                            style={
                              playing
                                ? { background: current.accent, color: "#05070B" }
                                : { color: current.accent, boxShadow: `inset 0 0 0 1px ${current.accent}55` }
                            }
                          >
                            {n + 1}
                          </span>
                          <span>{s}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* What It Changes */}
              <div className="mt-7">
                <h4 className="text-xs font-mono font-medium uppercase tracking-[0.16em] text-fg-muted">
                  {section.changesLabel}
                </h4>
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-fg">
                  {current.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-[#27D3C2] mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-border-token">
              <Link
                href={current.href}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#FA5B0F] hover:text-[#E04E08] group"
              >
                <span>{fill(section.linkLabel, { industry: current.label.toLowerCase() })}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/industries"
                className="text-xs font-mono text-fg-muted hover:text-fg transition-colors"
              >
                View all industries →
              </Link>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
