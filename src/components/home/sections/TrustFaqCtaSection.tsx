"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  KeyRound,
  Layers,
  ListChecks,
  Plug,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Workflow,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HeroParticlesSVG } from "@/components/3d/CanvasFallback";
import { FAQAccordion } from "@/components/home/FAQAccordion";
import { Eyebrow, Zone, ghostBtn, primaryBtn, sectionPad } from "../homeUi";
import { telHref, useHomeContent } from "../HomeContentContext";
import { SpotlightCard } from "../SpotlightCard";

const trustMeta: Record<
  string,
  {
    Icon: React.ComponentType<{ className?: string }>;
    color: string;
    badge: string;
    tagline: string;
    highlights: string[];
  }
> = {
  team: {
    Icon: Layers,
    color: "#FA5B0F",
    badge: "Unified Delivery",
    tagline: "Zero Hand-Off Silos",
    highlights: ["Single Engineering Core", "Unified Database & Schemas", "Direct Founder & Lead Accountability"],
  },
  ownership: {
    Icon: KeyRound,
    color: "#27D3C2",
    badge: "100% Client IP",
    tagline: "Zero Vendor Lock-In",
    highlights: ["Full Git Repository Rights", "Direct Keys & Cloud Credentials", "Portable PostgreSQL Schemas"],
  },
  tools: {
    Icon: Plug,
    color: "#FA5B0F",
    badge: "50+ Ecosystem Connectors",
    tagline: "Zero Rip-and-Replace",
    highlights: ["WhatsApp Cloud API", "Google Sheets & Enterprise Drive", "Custom CRMs, Shopify & Stripe"],
  },
  data: {
    Icon: ShieldCheck,
    color: "#27D3C2",
    badge: "Zero-Trust Security",
    tagline: "Enterprise Grade",
    highlights: ["TLS 1.3 & At-Rest AES-256", "Granular Row-Level Security (RLS)", "Zero LLM Training on Your Data"],
  },
  process: {
    Icon: ListChecks,
    color: "#8B7CFF",
    badge: "Milestone-Gated",
    tagline: "5-Stage Delivery Gate",
    highlights: ["Documented Architecture Before Code", "Sandbox Testing Before Live Traffic", "Production Audit Logging"],
  },
  people: {
    Icon: UserCheck,
    color: "#FFB547",
    badge: "Human-in-the-Loop",
    tagline: "Rule-Guided Automation",
    highlights: ["Strict Deterministic Guardrails", "Instant Escalation on Ambiguity", "Full Activity & Override Logs"],
  },
};

export function TrustSection() {
  const { trust: section, services } = useHomeContent().content;
  const trust = section.items;
  const featuredItems = trust.filter((t) => t.featured);
  const regularItems = trust.filter((t) => !t.featured);

  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activePod, setActivePod] = useState(0);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const podTelemetry = [
    { latency: "14ms", flow: "WhatsApp → CRM → Auto-Follow-Up" },
    { latency: "22ms", flow: "Next.js App → Postgres → Audit Log" },
    { latency: "18ms", flow: "Storefront → Checkout → ERP Sync" },
    { latency: "11ms", flow: "SEO & Ads → Attribution → Pipeline" },
  ];

  const renderCardMicroVisual = (icon: string, color: string, isActive: boolean) => {
    switch (icon) {
      case "ownership":
        return (
          <div className="mt-5 rounded-xl border border-border-token bg-bg/60 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-fg-muted">IP &amp; Code Ownership</span>
              <span style={{ color }} className="font-semibold">100% Client</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-token/60">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out group-hover:w-full"
                style={{
                  width: isActive ? "100%" : "78%",
                  background: `linear-gradient(90deg, ${color}, #FA5B0F)`,
                }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {["Git Repo", "Cloud Keys", "DB Schema"].map((chip) => (
                <span
                  key={chip}
                  className="rounded-md border border-border-token bg-surface px-2 py-0.5 font-mono text-[10px] text-fg-muted transition-colors group-hover:border-[#27D3C2]/40 group-hover:text-fg"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        );
      case "tools":
        return (
          <div className="mt-5 rounded-xl border border-border-token bg-bg/60 p-3">
            <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono">
              {["WhatsApp", "CRM", "Stripe"].map((node, i) => (
                <React.Fragment key={node}>
                  <span className="rounded-lg border border-border-token bg-surface px-2 py-1 text-fg transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#FA5B0F]/45">
                    {node}
                  </span>
                  {i < 2 && (
                    <span className="flex flex-1 items-center justify-center gap-1">
                      <span className="h-px flex-1 bg-border-strong" />
                      <span
                        className="h-1.5 w-1.5 rounded-full animate-pulse"
                        style={{ background: color, animationDelay: `${i * 250}ms` }}
                      />
                      <span className="h-px flex-1 bg-border-strong" />
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        );
      case "data":
        return (
          <div className="mt-5 rounded-xl border border-border-token bg-bg/60 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: color }} />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: color }} />
              </span>
              <span className="font-mono text-[11px] text-fg">Zero-Trust Guard</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[10px]">
              {["TLS 1.3", "AES-256", "RLS"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border-token bg-surface px-1.5 py-0.5 text-fg-muted transition-colors group-hover:text-fg"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        );
      case "process":
        return (
          <div className="mt-5 rounded-xl border border-border-token bg-bg/60 p-3 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-fg-muted">
              <span>Delivery Gates</span>
              <span style={{ color }}>5 Verified Stages</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {["01", "02", "03", "04", "05"].map((step, i) => (
                <div
                  key={step}
                  className="flex flex-col items-center gap-1 rounded-lg border border-border-token bg-surface py-1.5 font-mono text-[10px] text-fg-muted transition-all duration-300 group-hover:border-[#8B7CFF]/50 group-hover:text-fg"
                  style={{ transitionDelay: `${i * 55}ms` }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full transition-transform duration-300 group-hover:scale-125"
                    style={{ background: color, opacity: 0.45 + i * 0.13 }}
                  />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case "people":
        return (
          <div className="mt-5 rounded-xl border border-border-token bg-bg/60 p-3">
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border-token bg-surface px-2 py-1 text-fg">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Auto-Run
              </span>
              <span className="text-fg-muted">→</span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border-token bg-surface px-2 py-1 text-fg transition-colors group-hover:border-[#FFB547]/60">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                Human Escalation
              </span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const getMeta = (icon: string) =>
    trustMeta[icon] || {
      Icon: Layers,
      color: "#FA5B0F",
      badge: "Core Commitment",
      tagline: "Engineering Principle",
      highlights: [],
    };

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current;
    if (!el || regularItems.length === 0) return;
    const wrapped = (index + regularItems.length) % regularItems.length;
    const child = el.children[wrapped] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft, behavior: "smooth" });
      setActiveSlide(wrapped);
    }
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || regularItems.length === 0) return;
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
    if (closest !== activeSlide) setActiveSlide(closest);
  };

  const renderFeaturedCard = (t: (typeof trust)[number], extraClass = "") => {
    const meta = getMeta(t.icon);
    const { Icon, color } = meta;
    return (
      <SpotlightCard
        key={t.title}
        spotlightColor="rgba(250, 91, 15, 0.12)"
        className={`group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-border-token bg-gradient-to-b from-[var(--surface)] via-[var(--surface)] to-[var(--surface)] p-7 sm:p-9 backdrop-blur-xl transition-all duration-300 hover:border-border-token hover:shadow-[0_20px_50px_-15px_rgba(250,91,15,0.15)] ${extraClass}`}
      >
        {/* Subtle top accent gradient */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
        />

        <div>
          {/* Top Header Row */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <span
                className="grid h-12 w-12 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105"
                style={{
                  background: `${color}1A`,
                  color,
                  boxShadow: `inset 0 0 0 1px ${color}33`,
                }}
                aria-hidden="true"
              >
                <Icon className="h-6 w-6" />
              </span>
              <span className="text-xs font-mono uppercase tracking-wider text-[#FA5B0F]">
                {meta.tagline}
              </span>
            </div>

            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono tracking-wide text-[var(--pc)] light:text-[color-mix(in_srgb,var(--pc)_80%,#0F172A)]"
              style={{
                "--pc": color,
                background: `${color}14`,
                border: `1px solid ${color}33`,
              } as React.CSSProperties}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FA5B0F] animate-pulse" />
              {meta.badge}
            </span>
          </div>

          <h3 className="mt-6 text-2xl sm:text-3xl font-normal tracking-tight text-fg">
            {t.title}
          </h3>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-fg-muted max-w-2xl">
            {t.desc}
          </p>

          {/* Unified Architecture Visual Showcase */}
          <div className="my-7 rounded-2xl border border-border-token bg-surface p-5 sm:p-6 backdrop-blur-md relative overflow-hidden group/arch">
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-20 blur-3xl transition-opacity group-hover/arch:opacity-35"
              style={{ background: "#FA5B0F" }}
            />
            <div
              className="pointer-events-none absolute -left-10 -bottom-10 h-44 w-44 rounded-full opacity-15 blur-3xl"
              style={{ background: "#27D3C2" }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-token pb-3 text-xs">
              <div className="flex items-center gap-2 font-mono text-[#FA5B0F]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FA5B0F] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FA5B0F]" />
                </span>
                <span>DODAIL UNIFIED ARCHITECTURE</span>
              </div>
              <span className="text-[11px] font-mono text-fg-muted">
                Shared Data Core · Zero Silos
              </span>
            </div>

            {/* 4 Connected Pods (Interactive) */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.items.slice(0, 4).map((s, i) => {
                const isPodActive = activePod === i;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActivePod(i)}
                    onMouseEnter={() => setActivePod(i)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-left text-xs transition-all duration-300 ${
                      isPodActive
                        ? "border-[#FA5B0F]/60 bg-[#FA5B0F]/[0.08] shadow-[0_0_24px_-8px_rgba(250,91,15,0.45)] -translate-y-0.5"
                        : "border-border-token bg-[var(--surface-translucent)] hover:border-border-strong"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium text-fg">
                      <span
                        className={`h-2 w-2 rounded-full transition-transform ${
                          isPodActive ? "bg-[#FA5B0F] scale-110" : "bg-fg-muted/40"
                        }`}
                      />
                      {s.title}
                    </span>
                    <span className={`font-mono text-[11px] ${isPodActive ? "text-[#FA5B0F]" : "text-fg-muted"}`}>
                      Pod 0{i + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Selected Pod Telemetry Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-token bg-bg/60 px-3 py-2 font-mono text-[11px]">
              <span className="text-fg-muted">
                Route: <span className="text-fg">{podTelemetry[activePod]?.flow}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400 light:text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Synced · {podTelemetry[activePod]?.latency}
              </span>
            </div>
          </div>
        </div>

        {/* Highlights Grid */}
        <div className="mt-4 border-t border-border-token pt-6">
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-fg-muted">
            {meta.highlights.map((h, i) => (
              <li key={i} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#FA5B0F] shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </SpotlightCard>
    );
  };

  const renderStandardCard = (t: (typeof trust)[number], index: number, extraClass = "") => {
    const meta = getMeta(t.icon);
    const { Icon, color } = meta;
    const isActive = selectedCard === t.title;
    return (
      <motion.div
        key={t.title}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.24), ease: "easeOut" }}
        className={`flex ${extraClass}`}
      >
        <SpotlightCard
          spotlightColor={`${color}24`}
          className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border bg-surface p-6 sm:p-7 backdrop-blur-md transition-all duration-300 cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.45)] light:hover:shadow-[0_18px_40px_-14px_rgba(15,23,42,0.14)] ${
            isActive ? "border-[#FA5B0F]/50 ring-1 ring-[#FA5B0F]/25" : "border-border-token hover:border-border-strong"
          }`}
        >
          {/* Animated top accent beam */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-6 top-0 h-[2px] origin-center transition-transform duration-500 ${
              isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
            }`}
            style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
          />
          {/* Subtle ambient corner glow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25"
            style={{ background: color }}
          />

          <div
            onClick={() => setSelectedCard((prev) => (prev === t.title ? null : t.title))}
            role="button"
            tabIndex={0}
            aria-expanded={isActive}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelectedCard((prev) => (prev === t.title ? null : t.title));
              }
            }}
            className="flex h-full flex-col justify-between focus:outline-none"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span
                  className="grid h-11 w-11 place-items-center rounded-xl shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                  style={{
                    background: `${color}1A`,
                    color,
                    boxShadow: `inset 0 0 0 1px ${color}33`,
                  }}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-fg-muted border border-border-token bg-bg/50 transition-colors group-hover:text-fg"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                  {meta.tagline}
                </span>
              </div>

              <h3 className="mt-5 text-xl font-medium tracking-tight text-fg transition-colors group-hover:text-fg">
                {t.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">
                {t.desc}
              </p>

              {/* Interactive micro-widget tailored to each commitment */}
              {renderCardMicroVisual(t.icon, color, isActive)}
            </div>

            <div className="mt-5 border-t border-border-token pt-4">
              <ul className="space-y-2 text-xs text-fg-muted">
                {(isActive ? meta.highlights : meta.highlights.slice(0, 2)).map((h, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 transition-transform duration-200 group-hover:translate-x-0.5"
                    style={{ transitionDelay: `${i * 40}ms` }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color }} />
                    <span className="group-hover:text-fg transition-colors">{h}</span>
                  </li>
                ))}
              </ul>
              {meta.highlights.length > 2 && (
                <div className="mt-3 flex items-center justify-between text-[11px] font-mono">
                  <span style={{ color }} className="opacity-85 group-hover:opacity-100">
                    {isActive ? "Show less" : `+${meta.highlights.length - 2} more deliverable`}
                  </span>
                  <ArrowUpRight
                    className={`h-3.5 w-3.5 text-fg-muted transition-transform duration-300 ${
                      isActive ? "rotate-90 text-[#FA5B0F]" : "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    }`}
                  />
                </div>
              )}
            </div>
          </div>
        </SpotlightCard>
      </motion.div>
    );
  };

  return (
    <section id="why-dodail" aria-labelledby="why-title" className={`relative bg-surface ${sectionPad} pb-28 sm:pb-36`}>
      {/* Background ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[900px] rounded-full bg-[#FA5B0F]/[0.035] blur-[140px]" />
        <div className="absolute bottom-10 right-10 h-[400px] w-[500px] rounded-full bg-[#27D3C2]/[0.025] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            <Eyebrow>{section.eyebrow}</Eyebrow>
            <h2 id="why-title" className="section-title-clamp mt-4 text-fg">
              {section.title}
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-fg-muted">
            {section.description}
          </p>
        </div>

        {/* Mobile & Tablet (< lg): Featured Card + Swipeable Carousel for Remaining Cards */}
        <div className="lg:hidden space-y-5">
          {featuredItems.map((t) => renderFeaturedCard(t))}

          {regularItems.length > 0 && (
            <div>
              <div
                ref={carouselRef}
                onScroll={handleCarouselScroll}
                role="region"
                aria-roledescription="carousel"
                aria-label="Why Dodail highlights"
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {regularItems.map((t, idx) =>
                  renderStandardCard(t, idx, "w-[86%] sm:w-[calc(50%-0.5rem)] shrink-0 snap-start")
                )}
              </div>

              {/* Carousel Controls */}
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2" role="tablist" aria-label="Slide indicators">
                  {regularItems.map((t, i) => (
                    <button
                      key={t.title}
                      type="button"
                      role="tab"
                      aria-selected={activeSlide === i}
                      aria-label={`Show ${t.title}`}
                      onClick={() => scrollToSlide(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        activeSlide === i
                          ? "w-7 bg-[#FA5B0F]"
                          : "w-2 bg-fg-muted/30 hover:bg-fg-muted/60"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="mr-1 font-mono text-xs tabular-nums text-fg-muted">
                    {String(activeSlide + 1).padStart(2, "0")} / {String(regularItems.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeSlide - 1)}
                    aria-label="Previous card"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border-token bg-[var(--surface-translucent)] text-fg-muted transition hover:bg-[var(--surface-translucent-2)] hover:text-fg"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeSlide + 1)}
                    aria-label="Next card"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border-token bg-[var(--surface-translucent)] text-fg-muted transition hover:bg-[var(--surface-translucent-2)] hover:text-fg"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Desktop (lg+): Bento Box Grid */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-4">
          {trust.map((t, idx) =>
            t.featured
              ? renderFeaturedCard(t, "lg:col-span-2 lg:row-span-2")
              : renderStandardCard(t, idx)
          )}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 rounded-2xl border border-border-token bg-gradient-to-r from-[var(--surface)] to-[var(--surface)] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#FA5B0F] mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Engineering Deliverables
            </div>
            <h3 className="mt-1 text-lg sm:text-xl font-normal text-fg">
              Ready to see these commitments in live production?
            </h3>
            <p className="mt-1 text-sm text-fg-muted max-w-xl">
              Every project begins with a frank architecture discovery session to map your data and workflows before writing a single line of code.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/work"
              className="inline-flex items-center gap-2 rounded-xl border border-border-token bg-[var(--surface-translucent)] px-4 py-2.5 text-sm font-medium text-fg hover:bg-[var(--surface-translucent-2)] hover:border-border-token transition-all"
            >
              Explore our work <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/consultation"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FA5B0F] to-[#ff8548] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#FA5B0F]/25 hover:brightness-110 transition-all active:scale-95"
            >
              <Calendar className="h-4 w-4" />
              Schedule discovery call
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const { faq } = useHomeContent().content;
  if (faq.items.length === 0) return null;

  return (
    <section id="faq" aria-labelledby="faq-title" className={`relative bg-bg ${sectionPad}`}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-12">
          <Eyebrow tone="cyan">{faq.eyebrow}</Eyebrow>
          <h2 id="faq-title" className="section-title-clamp mt-4 text-fg">{faq.title}</h2>
        </div>
        <FAQAccordion items={faq.items} />
      </div>
    </section>
  );
}

export function CtaSection({ webgl }: { webgl: boolean }) {
  const { content, company } = useHomeContent();
  const { cta } = content;

  const ctaMetrics = [
    { label: "More Leads", value: "3x" },
    { label: "Faster Lead Response", value: "9x" },
    { label: "Time Saved", value: "70%" },
    { label: "Revenue Growth", value: "2.5x" },
  ];

  return (
    <section id="contact" aria-labelledby="cta-title" className="relative overflow-hidden px-5 sm:px-8 lg:px-12 py-16 sm:py-24 bg-bg">
      <div className="relative mx-auto max-w-7xl">
        {/* Large Rounded CTA Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#FA5B0F]/30 bg-surface p-8 sm:p-12 lg:p-16 shadow-2xl">
          {/* Ambient Lighting Orbs */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#FA5B0F]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#FA5B0F]/20 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Copy & Actions */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <h2 id="cta-title" className="text-3xl sm:text-5xl font-bold tracking-tight text-fg leading-tight">
                Ready to build a smarter, faster, more profitable business?
              </h2>
              <p className="text-base sm:text-lg text-fg-muted leading-relaxed max-w-xl">
                Book a free consultation with our team and get a clear plan on how we can help you with AI, automation and custom software.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Button
                  href="/consultation"
                  variant="primary"
                  size="lg"
                  className="rounded-full bg-[#FA5B0F] hover:bg-[#E04E08] text-white px-8 py-4 font-semibold shadow-xl shadow-[#FA5B0F]/20 transition-all hover:scale-105"
                >
                  <span>Book a Free Consultation</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <Button
                  href="/contact"
                  variant="outline"
                  size="lg"
                  className="rounded-full border border-border-token bg-[var(--surface-translucent)] hover:bg-[var(--surface-translucent-2)] text-fg px-7 py-4 font-semibold transition"
                >
                  Send a Message
                </Button>
              </div>
            </div>

            {/* Right Column: 4 Metric Badges */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              {ctaMetrics.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[var(--surface-translucent-2)] border border-[#FA5B0F]/20 backdrop-blur-md flex flex-col justify-center items-center text-center space-y-1 hover:border-[#FA5B0F]/40 transition"
                >
                  <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#FA5B0F]">
                    {m.value}
                  </span>
                  <span className="text-xs text-fg-muted font-medium">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legal & Location Bar */}
        <p className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border-token pt-8 text-xs text-fg-muted">
          <span className="font-semibold text-fg">{company.name}</span>
          <span>
            {company.city}, {company.region}, {company.country}
          </span>
          {company.phone && (
            <a href={telHref(company.phone)} className="underline underline-offset-4 hover:text-[#FA5B0F]">
              {company.phone}
            </a>
          )}
          {company.email && (
            <a href={`mailto:${company.email}`} className="underline underline-offset-4 hover:text-[#FA5B0F]">
              {company.email}
            </a>
          )}
        </p>
      </div>
    </section>
  );
}
