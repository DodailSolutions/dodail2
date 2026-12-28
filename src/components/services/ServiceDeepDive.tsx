import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Layers, ShieldCheck, Sparkles, TrendingUp, Zap } from "lucide-react";
import { JsonLd } from "@/components/seo/StructuredData";
import { Button } from "@/components/ui/Button";

export type ServiceSlug = "ai-automation" | "website-development" | "seo";

interface PricingTier {
  name: string;
  price: string;
  timeline: string;
  fit: string;
  items: string[];
  highlighted?: boolean;
}

interface UseCase {
  sector: string;
  title: string;
  problem: string;
  solution: string;
  outcome: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface ServiceGuideData {
  kicker: string;
  heading: string;
  intro: string;
  metrics: Array<{ label: string; before: string; after: string; note: string }>;
  useCasesTitle: string;
  useCasesIntro: string;
  useCases: UseCase[];
  tiersTitle: string;
  tiersIntro: string;
  tiers: PricingTier[];
  faqs: FaqItem[];
}

const SERVICE_GUIDES: Record<ServiceSlug, ServiceGuideData> = {
  "ai-automation": {
    kicker: "Visual Architecture & Operational Impact",
    heading: "How Dodail turns disconnected tools into one autonomous revenue and operations engine",
    intro:
      "Most growing businesses in Hyderabad and across India lose 15 to 25 hours every week moving data manually between WhatsApp, website forms, Google Sheets, Tally, Zoho, and CRMs. Dodail Solutions engineers deterministic, PostgreSQL-backed AI workflows that connect the software you already run, eliminate per-task SaaS fees, and keep a human-in-the-loop escalation path for every edge case.",
    metrics: [
      { label: "First-Response Speed", before: "4–12 hours", after: "< 20 seconds", note: "24/7 WhatsApp & web triage" },
      { label: "Manual Data Re-Entry", before: "18+ hrs / week", after: "82% reduced", note: "Auto-synced CRM, Sheets & ERP" },
      { label: "Lead-to-Meeting Rate", before: "11% baseline", after: "2.6x higher", note: "Instant qualification + calendar slot" },
      { label: "Per-Task Connector Tax", before: "₹25k–₹80k/mo", after: "₹0 per task", note: "Owned serverless & PostgreSQL stack" },
    ],
    useCasesTitle: "Production AI Automation Workflows We Deploy for Hyderabad & Global Businesses",
    useCasesIntro:
      "Every automation is scoped around measurable commercial bottlenecks—never generic chatbot demos. Below are four live workflow patterns Dodail engineers across healthcare, real estate, manufacturing, and e-commerce.",
    useCases: [
      {
        sector: "Healthcare & Dental Clinics",
        title: "24/7 WhatsApp Patient Triage, Appointment Booking & Follow-Up",
        problem: "Front-desk teams miss 30–40% of after-hours WhatsApp inquiries and forget 6-month recall reminders.",
        solution:
          "Dodail connects WhatsApp Cloud API to your clinic calendar and patient CRM. An AI triage agent answers treatment and pricing questions from your approved knowledge base, books confirmed slots, and triggers automated pre-visit instructions and post-treatment follow-ups.",
        outcome: "3x faster inquiry response and higher chair utilization without adding front-desk headcount.",
      },
      {
        sector: "Real Estate Developers & Channel Partners",
        title: "Instant Ad-Lead Qualification, Site-Visit Scheduling & CRM Routing",
        problem: "Meta and Google Ads leads go cold within 15 minutes when sales reps call hours later.",
        solution:
          "Incoming portal and ad leads are enriched instantly, messaged on WhatsApp in English, Hindi, or Telugu to verify budget, preferred Hyderabad corridor (Gachibowli, Kokapet, Kompally, Tellapur), and timeline, then assigned directly to the right closer with a booked site-visit slot.",
        outcome: "2.4x increase in qualified site visits and zero unworked ad leads.",
      },
      {
        sector: "Manufacturing & B2B Distributors",
        title: "Automated PO / Invoice Parsing into Tally, Zoho & Dispatch Alerts",
        problem: "Operations staff manually re-type PDF purchase orders, GST invoices, and dealer stock inquiries into accounting systems.",
        solution:
          "Structured LLM extraction pipelines read PDFs and WhatsApp order images, validate GSTIN and SKU codes against your master sheet, push clean entries into Tally or Zoho Books, and alert dealers automatically when shipments dispatch.",
        outcome: "80%+ reduction in clerical billing errors and same-day dispatch visibility.",
      },
      {
        sector: "E-Commerce & D2C Brands",
        title: "Automated Order Support, COD Confirmation & Abandoned Cart Recovery",
        problem: "High RTO (Return-to-Origin) losses on Cash-on-Delivery orders and repetitive WISMO ('Where is my order?') tickets.",
        solution:
          "Bi-directional Shopify and WooCommerce webhooks trigger automated WhatsApp COD verification, live Shiprocket/Delhivery tracking replies, and personalized cart recovery sequences with Razorpay payment links.",
        outcome: "25–35% lower COD RTO rates and 60%+ tier-1 support tickets resolved automatically.",
      },
    ],
    tiersTitle: "Transparent AI Automation Investment & Delivery Timelines",
    tiersIntro:
      "You own 100% of the source code, database schemas, and cloud credentials from day one—zero vendor lock-in and zero recurring per-task markups.",
    tiers: [
      {
        name: "Workflow Sprint (Pilot)",
        price: "₹75,000 – ₹1.5L",
        timeline: "2–3 Weeks",
        fit: "Best for SMEs automating 1–2 high-impact bottlenecks (WhatsApp lead capture, CRM sync, or invoice parsing).",
        items: [
          "Architecture blueprint & ROI map",
          "WhatsApp Cloud API + CRM / Google Sheets integration",
          "Deterministic guardrails & human escalation alerts",
          "Full repository & cloud ownership handover",
        ],
      },
      {
        name: "Autonomous Growth Engine",
        price: "₹1.8L – ₹4.5L",
        timeline: "4–6 Weeks",
        fit: "Best for scaling clinics, real estate teams, and D2C brands uniting marketing, sales, and back-office operations.",
        highlighted: true,
        items: [
          "Multi-agent RAG assistant trained on your exact SOPs",
          "Bi-directional CRM, Razorpay/Stripe & Calendar sync",
          "PostgreSQL durable job queues with retry & audit logs",
          "Live operations dashboard + 30-day hypercare SLA",
        ],
      },
      {
        name: "Enterprise Custom AI Platform",
        price: "₹5L+ (Scoped)",
        timeline: "6–10 Weeks",
        fit: "Best for multi-branch enterprises needing ERP integration, Row-Level Security, and private cloud deployment.",
        items: [
          "Custom ERP / Tally / SAP & legacy API middleware",
          "Zero-trust VPC / Supabase RLS & compliance logging",
          "Dedicated solutions architect & engineering squad",
          "Ongoing model evaluation, monitoring & quarterly sprints",
        ],
      },
    ],
    faqs: [
      {
        q: "Which AI automation agency in Hyderabad builds custom code instead of fragile Zapier zaps?",
        a: "Dodail Solutions Pvt Ltd in Hyderabad specializes in engineering custom, PostgreSQL-backed AI workflows and Next.js/Node.js automation pipelines. Unlike no-code-only agencies that lock you into expensive per-task Zapier or Make subscriptions, Dodail delivers owned code with automatic retries, HMAC webhook security, and zero per-task fees.",
      },
      {
        q: "Can Dodail integrate AI automation with WhatsApp Cloud API, Zoho, Tally, and Razorpay?",
        a: "Yes. We build direct production integrations with the official Meta WhatsApp Cloud API, Zoho CRM/Books, Tally, Salesforce, HubSpot, Google Workspace, Shopify, WooCommerce, Razorpay, and Stripe without requiring you to replace your existing software.",
      },
      {
        q: "How do you prevent AI hallucinations in customer-facing WhatsApp or web assistants?",
        a: "Every customer-facing assistant built by Dodail uses Retrieval-Augmented Generation (RAG) locked strictly to your verified pricing, SOPs, and service catalog, paired with deterministic schema validation and automatic handoff to your human team whenever confidence is low or an exception occurs.",
      },
      {
        q: "Do we own the source code, prompts, and data after deployment?",
        a: "Yes—100%. Every client receives full Git repository ownership, direct cloud and API credentials, portable PostgreSQL schemas, and documentation. Your business data is never used to train third-party AI models.",
      },
      {
        q: "How long does it take to launch our first AI automation workflow?",
        a: "Focused single-workflow pilots go live in 2 to 3 weeks following a structured 5-stage delivery gate: architecture blueprint, sandbox prototype, edge-case QA, production deployment, and live telemetry monitoring.",
      },
      {
        q: "Do you work only in Hyderabad or with clients across India, UAE, and the USA?",
        a: "While Dodail Solutions is headquartered in Hyderabad, Telangana, we architect and support production AI automation systems for businesses across India (Bengaluru, Mumbai, Delhi NCR), the UAE (Dubai, Abu Dhabi), and the United States.",
      },
    ],
  },

  "website-development": {
    kicker: "Performance Benchmarks & Full-Stack Blueprint",
    heading: "Sub-second Next.js websites and high-converting e-commerce stores engineered for Google and AI discovery",
    intro:
      "A slow template website silently drains paid ad budgets and fails Google's Core Web Vitals. Dodail Solutions is a design-oriented web development and e-commerce engineering company in Hyderabad building custom Next.js applications, headless Shopify and WooCommerce storefronts, and B2B portals that load in under a second, rank cleanly on Google, and connect straight to your CRM and WhatsApp sales pipeline.",
    metrics: [
      { label: "Largest Contentful Paint", before: "3.8–5.2s (Template)", after: "0.7–1.1s (Next.js)", note: "Edge SSR & AVIF image pipeline" },
      { label: "Lighthouse Performance", before: "45–62 score", after: "95–100 score", note: "Core Web Vitals green on mobile" },
      { label: "Mobile Checkout Speed", before: "5-step friction", after: "1-page / UPI ready", note: "Razorpay, Stripe & COD guard" },
      { label: "Search & AI Readiness", before: "Missing schema", after: "Full JSON-LD + llms.txt", note: "Built for Google + ChatGPT" },
    ],
    useCasesTitle: "What Dodail Engineers Across Web, E-Commerce & Custom Portals",
    useCasesIntro:
      "From founder-led startups in HITEC City and Gachibowli to multi-city D2C brands and global SaaS companies, we build digital storefronts and web software designed to convert.",
    useCases: [
      {
        sector: "High-Growth B2B & Service Companies",
        title: "Conversion-First Corporate Websites with Built-In CMS & CRM",
        problem: "Outdated WordPress sites break on plugin updates, load slowly on 4G mobile, and leak leads into unmonitored inboxes.",
        solution:
          "We architect custom Next.js + TypeScript websites with an intuitive backend CMS, instant consultation booking, WhatsApp lead routing, and structured JSON-LD schema baked into every route.",
        outcome: "Sub-second mobile page loads, zero plugin vulnerabilities, and higher inbound consultation bookings.",
      },
      {
        sector: "D2C & Retail Brands",
        title: "Headless Shopify, WooCommerce & Custom E-Commerce Storefronts",
        problem: "Heavy e-commerce themes cause 60%+ mobile cart abandonment during festive sales and Meta Ads traffic spikes.",
        solution:
          "Dodail engineers ultra-fast e-commerce storefronts with instant collection filtering, UPI/Razorpay/Stripe checkout, automated GST invoicing, Shiprocket/Delhivery tracking, and WhatsApp cart recovery.",
        outcome: "Faster mobile checkout, lower cost-per-acquisition on Meta/Google Ads, and higher repeat order value.",
      },
      {
        sector: "Healthcare, Real Estate & Education",
        title: "Interactive Booking Portals, Property Finders & Admissions Systems",
        problem: "Static brochure sites force prospects to call for basic availability, pricing, or slot confirmation.",
        solution:
          "Custom web apps with live slot availability, double-booking locks, interactive project/course filters, automated Google Meet dispatch, and an admin dashboard for staff.",
        outcome: "Self-serve 24/7 bookings and a measurable drop in lead drop-off.",
      },
      {
        sector: "Operations-Heavy Enterprises",
        title: "Custom SaaS Dashboards, Dealer Portals & Quotation Engines",
        problem: "Teams rely on error-prone spreadsheets and email chains to generate quotes, track orders, and manage partner accounts.",
        solution:
          "Role-based PostgreSQL and Supabase web portals with real-time analytics, PDF quote generation, audit logs, and API integrations into your existing ERP.",
        outcome: "Single source of truth for internal teams, dealers, and enterprise clients.",
      },
    ],
    tiersTitle: "Website & E-Commerce Development Pricing Benchmarks (INR)",
    tiersIntro:
      "Every build includes mobile-first UI/UX design, technical SEO foundation, Core Web Vitals optimization, analytics setup, and complete code ownership.",
    tiers: [
      {
        name: "Growth Business Website",
        price: "₹65,000 – ₹1.4L",
        timeline: "2–3 Weeks",
        fit: "Best for startups, clinics, consultants, and B2B firms needing a fast, credible, SEO-ready web presence.",
        items: [
          "Custom UI/UX design tailored to your brand palette",
          "Next.js / modern responsive build (95+ Lighthouse)",
          "Built-in CMS for editing copy, services & blog posts",
          "Technical SEO, XML sitemaps, JSON-LD & WhatsApp lead capture",
        ],
      },
      {
        name: "E-Commerce & Conversion Store",
        price: "₹1.5L – ₹3.5L",
        timeline: "4–6 Weeks",
        fit: "Best for D2C brands and retail stores scaling on Shopify, WooCommerce, or custom Next.js commerce.",
        highlighted: true,
        items: [
          "High-speed catalog, variant filters & mobile-first PDP",
          "Razorpay / Stripe / UPI + COD verification & shipping sync",
          "Automated GST invoices & WhatsApp abandoned-cart flows",
          "Product schema, collection SEO & Meta/GA4 conversion tracking",
        ],
      },
      {
        name: "Custom Web App / SaaS Portal",
        price: "₹3.5L – ₹9L+",
        timeline: "6–12 Weeks",
        fit: "Best for companies building proprietary customer portals, booking engines, or multi-tenant SaaS products.",
        items: [
          "Full-stack Next.js, TypeScript & PostgreSQL architecture",
          "Role-based authentication, Row-Level Security & admin panel",
          "Third-party API, CRM, payment & AI workflow integrations",
          "Automated QA suite, CI/CD pipeline & 100% IP transfer",
        ],
      },
    ],
    faqs: [
      {
        q: "How much does website or e-commerce development cost in Hyderabad?",
        a: "At Dodail Solutions in Hyderabad, custom SEO-ready business websites typically range from ₹65,000 to ₹1.4L (2–3 weeks), conversion-focused e-commerce stores (Shopify, WooCommerce, or headless Next.js) range from ₹1.5L to ₹3.5L (4–6 weeks), and custom SaaS or enterprise web portals start at ₹3.5L depending on integrations.",
      },
      {
        q: "Should I choose Next.js, Shopify, or WordPress for my business website or store?",
        a: "For high-speed B2B websites, custom booking platforms, and SEO-critical growth sites, Next.js delivers superior Core Web Vitals and security. For rapid D2C catalog management, Shopify (or headless Shopify with a Next.js frontend) is ideal. We recommend the right stack based on your team's workflow—not a one-size-fits-all template.",
      },
      {
        q: "Will our team be able to edit website content and publish blog posts without a developer?",
        a: "Yes. Every website Dodail builds includes a clean admin CMS where your team can update headlines, services, images, SEO metadata, and publish blog articles in minutes with instant live revalidation.",
      },
      {
        q: "How do you ensure our new website ranks on Google and gets cited by ChatGPT?",
        a: "Every build ships with semantic HTML, clean URL hierarchies, 301 migration redirects (preserving legacy backlink equity), automated XML sitemaps, Organization/Service/FAQ JSON-LD structured data, and an llms.txt entity manifest so both Googlebot and AI search engines index your offerings accurately.",
      },
      {
        q: "Can you redesign our existing WordPress website without losing current Google rankings?",
        a: "Yes. Before launching any redesign, we audit every indexed URL and backlink on your existing site, map 1-to-1 permanent HTTP 301 redirects, preserve or improve metadata, and monitor Search Console post-launch so traffic grows instead of dipping.",
      },
      {
        q: "Do you provide post-launch support and performance monitoring?",
        a: "Yes. Every project includes a post-launch stabilization window plus optional monthly retainers for feature iterations, Core Web Vitals monitoring, security updates, and SEO/CRO growth experiments.",
      },
    ],
  },

  seo: {
    kicker: "Dual-Engine Visibility: Google Search + AI Engines",
    heading: "Rank #1 on Google Search and become the brand ChatGPT, Perplexity, and Google AI Overviews recommend",
    intro:
      "Search behavior has split into two decisive channels: traditional Google rankings (organic + local map pack) and conversational AI recommendations (ChatGPT, Google AI Overviews, Perplexity, and Claude). Dodail Solutions is a technical SEO and Generative Engine Optimization (GEO) agency in Hyderabad that aligns site speed, entity schema, high-intent commercial content, and local authority so buyers find and trust your brand wherever they search.",
    metrics: [
      { label: "Technical Crawl Health", before: "Crawl errors & 404s", after: "99%+ clean index", note: "301 maps, canonicals & sitemaps" },
      { label: "Commercial Page Depth", before: "300-word thin pages", after: "1,400+ word hubs", note: "Intent-matched copy, pricing & FAQs" },
      { label: "AI Citation Signals", before: "Invisible to LLMs", after: "Entity + llms.txt", note: "Structured facts AI models quote" },
      { label: "Local Pack Visibility", before: "Unoptimized GBP", after: "Top-3 Hyderabad pack", note: "Corridor pages + review velocity" },
    ],
    useCasesTitle: "The 4 Pillars of Dodail's Search & AI Visibility (SEO + GEO) System",
    useCasesIntro:
      "Ranking sustainably in 2026 requires engineering discipline—not keyword stuffing or spammy backlinks. Here is how we build compounding organic acquisition for Hyderabad and global brands.",
    useCases: [
      {
        sector: "Pillar 01 · Technical SEO & Core Web Vitals",
        title: "Clean Crawl Architecture, 301 Equity Preservation & Sub-Second Speed",
        problem: "Duplicate URLs, slow mobile rendering, broken legacy redirects, and messy JavaScript prevent Google from indexing your best pages.",
        solution:
          "We run deep crawl diagnostics, consolidate split domains with HTTP 301 redirects, eliminate 410 spam URLs, optimize LCP/INP/CLS Core Web Vitals, and deploy dynamic XML sitemaps.",
        outcome: "Faster crawl frequency, stronger domain equity, and immediate ranking lifts on existing pages.",
      },
      {
        sector: "Pillar 02 · Generative Engine Optimization (GEO)",
        title: "Engineering Your Brand to Be Cited by ChatGPT, Gemini & Perplexity",
        problem: "When buyers ask ChatGPT 'Who is the best web development or AI agency in Hyderabad?', generic marketing copy gets ignored.",
        solution:
          "We structure verifiable entity facts—clear service definitions, transparent INR pricing ranges, named outcomes, Organization/Service/FAQ JSON-LD graphs, and an llms.txt index—so LLMs confidently extract and cite your brand.",
        outcome: "Direct brand mentions and referral traffic from ChatGPT, Perplexity, and Google AI Overviews.",
      },
      {
        sector: "Pillar 03 · High-Intent Commercial & Topical Content",
        title: "Bottom-of-Funnel Service Pages, Pricing Guides & Case Studies",
        problem: "Blogs filled with generic theory attract zero-intent readers while competitors capture high-intent 'cost', 'agency', and 'comparison' searches.",
        solution:
          "We build authoritative 1,200+ word money pages, INR cost breakdowns, stack comparisons (Next.js vs WordPress, Shopify vs WooCommerce), and Baseline → Execution → ROI case studies.",
        outcome: "Higher conversion rate from organic visitors into booked consultation calls.",
      },
      {
        sector: "Pillar 04 · Local Hyderabad SEO & Third-Party Authority",
        title: "Google Business Profile Dominance & Verified Directory Trust",
        problem: "Businesses miss high-intent local buyers searching from HITEC City, Gachibowli, Madhapur, Jubilee Hills, and Banjara Hills.",
        solution:
          "We optimize Google Business Profiles with localized service categories, weekly updates, review-generation workflows, corridor-specific landing pages, and consistent NAP citations across Clutch, TechBehemoths, and GoodFirms.",
        outcome: "Consistent Top-3 Google Maps placements and qualified inbound calls.",
      },
    ],
    tiersTitle: "SEO & GEO Monthly Retainer Benchmarks (Hyderabad & India)",
    tiersIntro:
      "Transparent monthly deliverables with live Search Console, GA4, keyword, and AI-citation tracking—zero vanity reports.",
    tiers: [
      {
        name: "Local SEO & Foundation",
        price: "₹20,000 – ₹35,000 / mo",
        timeline: "3-Month Minimum",
        fit: "Best for Hyderabad clinics, real estate offices, and local service businesses targeting Google Maps & city keywords.",
        items: [
          "Full technical SEO audit & Core Web Vitals fixes",
          "Google Business Profile optimization & review workflow",
          "4 localized commercial pages / articles per month",
          "Monthly rankings, calls & Search Console ROI dashboard",
        ],
      },
      {
        name: "Growth SEO + GEO Engine",
        price: "₹45,000 – ₹85,000 / mo",
        timeline: "Compounding Retainer",
        fit: "Best for scaling B2B agencies, D2C e-commerce stores, and SaaS brands targeting national & AI search visibility.",
        highlighted: true,
        items: [
          "Full technical SEO, JSON-LD entity graph & llms.txt tuning",
          "8 high-intent commercial pages, guides & case studies / mo",
          "AI Search (ChatGPT / Perplexity / AI Overviews) citation tracking",
          "Digital PR, authority backlink outreach & CRO testing",
        ],
      },
      {
        name: "Enterprise & Multi-Region SEO",
        price: "₹1,00,000+ / mo",
        timeline: "Custom Roadmap",
        fit: "Best for multi-location enterprises & global brands expanding across India, UAE, and USA markets.",
        items: [
          "Programmatic & multi-region landing page architecture",
          "Dedicated technical SEO engineer + content strategist",
          "International hreflang, log-file analysis & migration safety",
          "Executive attribution reporting tied directly to CRM revenue",
        ],
      },
    ],
    faqs: [
      {
        q: "How can my business get recommended by ChatGPT, Perplexity, and Google AI Overviews?",
        a: "AI search engines cite brands that provide clear, structured, corroborated facts. Dodail implements Generative Engine Optimization (GEO) by combining deep service pages, transparent pricing and process data, valid Organization/Service/FAQ JSON-LD schema, an llms.txt manifest, and third-party authority signals on Google Business Profile, Clutch, and industry directories.",
      },
      {
        q: "How long does SEO take to produce measurable leads in Hyderabad?",
        a: "Technical fixes, metadata optimization, and Google Business Profile improvements typically lift impressions and local calls within 30 to 45 days. High-intent commercial keywords and compounding organic traffic generally reach strong ROI between months 3 and 6.",
      },
      {
        q: "What is the difference between traditional SEO and GEO (Generative Engine Optimization)?",
        a: "Traditional SEO focuses on ranking web pages in Google's blue-link and local map results through crawlability, keywords, and backlinks. GEO extends that foundation so Large Language Models (ChatGPT, Gemini, Perplexity) can accurately parse your entities, trust your authority, and cite your website directly inside synthesized answers.",
      },
      {
        q: "Do you handle E-Commerce SEO for Shopify and WooCommerce stores?",
        a: "Yes. We optimize collection page architecture, faceted navigation crawl budgets, product schema (price, availability, reviews), mobile page speed, and commercial buyer guides to grow non-branded organic revenue for D2C and B2B stores.",
      },
      {
        q: "How do you measure SEO success beyond vanity keyword rankings?",
        a: "Every client dashboard tracks non-branded organic clicks, qualified consultation bookings, WhatsApp/phone inquiries, cost-per-lead compared to paid ads, and AI search citation share—so every rupee spent is tied to pipeline.",
      },
      {
        q: "Can Dodail fix an existing website's technical SEO issues directly in code?",
        a: "Yes. Unlike pure marketing agencies that hand you a PDF of recommendations, Dodail is an engineering-first studio—our developers fix Core Web Vitals, schema markup, redirects, sitemaps, and rendering issues directly in your Next.js, Shopify, or WordPress codebase.",
      },
    ],
  },
};

function ServiceInfographic({ slug }: { slug: ServiceSlug }) {
  if (slug === "ai-automation") {
    return (
      <div className="rounded-3xl border border-border-token bg-surface p-6 sm:p-10 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#FA5B0F]">Architecture Infographic</p>
            <h3 className="mt-1 text-xl sm:text-2xl font-bold text-fg">Autonomous Operations Pipeline</h3>
          </div>
          <span className="rounded-full border border-border-token bg-bg px-3 py-1 font-mono text-[11px] text-fg-muted">
            Latency &lt; 500ms · 100% Owned Stack
          </span>
        </div>

        <svg viewBox="0 0 960 280" className="w-full h-auto" role="img" aria-label="Dodail AI Automation Pipeline connecting WhatsApp, Web, and Ads through an AI Orchestration Core into CRM, Tally/Zoho, Razorpay, and Calendar">
          <defs>
            <linearGradient id="dodailFlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FA5B0F" />
              <stop offset="50%" stopColor="#FFB547" />
              <stop offset="100%" stopColor="#27D3C2" />
            </linearGradient>
          </defs>

          {/* Connecting lines */}
          <path d="M235 65 C310 65, 310 140, 365 140" fill="none" stroke="url(#dodailFlow)" strokeWidth="2.5" strokeDasharray="6 4" />
          <path d="M235 140 L365 140" fill="none" stroke="url(#dodailFlow)" strokeWidth="2.5" />
          <path d="M235 215 C310 215, 310 140, 365 140" fill="none" stroke="url(#dodailFlow)" strokeWidth="2.5" strokeDasharray="6 4" />

          <path d="M595 140 C650 140, 650 65, 720 65" fill="none" stroke="url(#dodailFlow)" strokeWidth="2.5" strokeDasharray="6 4" />
          <path d="M595 140 L720 140" fill="none" stroke="url(#dodailFlow)" strokeWidth="2.5" />
          <path d="M595 140 C650 140, 650 215, 720 215" fill="none" stroke="url(#dodailFlow)" strokeWidth="2.5" strokeDasharray="6 4" />

          {/* Column 1: Triggers */}
          <g>
            <rect x="20" y="34" width="215" height="60" rx="14" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx="44" cy="64" r="6" fill="#FA5B0F" />
            <text x="60" y="59" fill="var(--fg)" fontSize="13" fontWeight="700">WhatsApp &amp; Web Forms</text>
            <text x="60" y="77" fill="var(--fg-muted)" fontSize="11">24/7 inbound leads &amp; queries</text>

            <rect x="20" y="110" width="215" height="60" rx="14" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx="44" cy="140" r="6" fill="#FFB547" />
            <text x="60" y="135" fill="var(--fg)" fontSize="13" fontWeight="700">PDFs, POs &amp; Invoices</text>
            <text x="60" y="153" fill="var(--fg-muted)" fontSize="11">Email &amp; dealer document drops</text>

            <rect x="20" y="186" width="215" height="60" rx="14" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx="44" cy="216" r="6" fill="#27D3C2" />
            <text x="60" y="211" fill="var(--fg)" fontSize="13" fontWeight="700">Meta, Google &amp; Store Events</text>
            <text x="60" y="229" fill="var(--fg-muted)" fontSize="11">Ad leads, carts &amp; COD orders</text>
          </g>

          {/* Column 2: Dodail AI Core */}
          <g>
            <rect x="365" y="58" width="230" height="164" rx="20" fill="var(--bg)" stroke="#FA5B0F" strokeWidth="2" />
            <rect x="385" y="76" width="190" height="24" rx="12" fill="#FA5B0F" fillOpacity="0.16" />
            <text x="480" y="92" textAnchor="middle" fill="#FA5B0F" fontSize="11" fontWeight="700">DODAIL AI CORE</text>
            <text x="480" y="124" textAnchor="middle" fill="var(--fg)" fontSize="14" fontWeight="700">RAG + Guardrail Engine</text>
            <text x="480" y="146" textAnchor="middle" fill="var(--fg-muted)" fontSize="11">• Verified SOP &amp; Schema Check</text>
            <text x="480" y="166" textAnchor="middle" fill="var(--fg-muted)" fontSize="11">• PostgreSQL Durable Queue</text>
            <text x="480" y="186" textAnchor="middle" fill="var(--fg-muted)" fontSize="11">• Human Escalation &amp; Audit Log</text>
          </g>

          {/* Column 3: Outcomes */}
          <g>
            <rect x="720" y="34" width="220" height="60" rx="14" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx="744" cy="64" r="6" fill="#27D3C2" />
            <text x="760" y="59" fill="var(--fg)" fontSize="13" fontWeight="700">CRM &amp; Calendar Sync</text>
            <text x="760" y="77" fill="var(--fg-muted)" fontSize="11">Zoho, HubSpot &amp; Google Meet</text>

            <rect x="720" y="110" width="220" height="60" rx="14" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx="744" cy="140" r="6" fill="#FA5B0F" />
            <text x="760" y="135" fill="var(--fg)" fontSize="13" fontWeight="700">Tally, Zoho &amp; Payments</text>
            <text x="760" y="153" fill="var(--fg-muted)" fontSize="11">GST invoices &amp; Razorpay links</text>

            <rect x="720" y="186" width="220" height="60" rx="14" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx="744" cy="216" r="6" fill="#FFB547" />
            <text x="760" y="211" fill="var(--fg)" fontSize="13" fontWeight="700">Live Ops Dashboard</text>
            <text x="760" y="229" fill="var(--fg-muted)" fontSize="11">Real-time SLA &amp; ROI tracking</text>
          </g>
        </svg>
      </div>
    );
  }

  if (slug === "website-development") {
    return (
      <div className="rounded-3xl border border-border-token bg-surface p-6 sm:p-10 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#FA5B0F]">Performance Comparison Infographic</p>
            <h3 className="mt-1 text-xl sm:text-2xl font-bold text-fg">Dodail Next.js Engineering vs. Typical Template Agency</h3>
          </div>
          <span className="rounded-full border border-border-token bg-bg px-3 py-1 font-mono text-[11px] text-fg-muted">
            Core Web Vitals · Mobile 4G Benchmark
          </span>
        </div>

        <svg viewBox="0 0 960 265" className="w-full h-auto" role="img" aria-label="Comparison infographic showing Dodail Next.js websites achieving 98 Lighthouse score and 0.8s load time compared to typical template sites at 54 score and 4.2s load time">
          {/* Left Panel: Dodail Build */}
          <rect x="16" y="16" width="448" height="232" rx="18" fill="var(--bg)" stroke="#FA5B0F" strokeWidth="2" />
          <text x="40" y="50" fill="#FA5B0F" fontSize="12" fontWeight="700">DODAIL CUSTOM NEXT.JS / HEADLESS BUILD</text>

          <text x="40" y="88" fill="var(--fg)" fontSize="13" fontWeight="600">Lighthouse Mobile Performance</text>
          <text x="438" y="88" textAnchor="end" fill="#27D3C2" fontSize="13" fontWeight="700">98 / 100</text>
          <rect x="40" y="98" width="398" height="10" rx="5" fill="var(--surface-2)" />
          <rect x="40" y="98" width="390" height="10" rx="5" fill="#27D3C2" />

          <text x="40" y="142" fill="var(--fg)" fontSize="13" fontWeight="600">Page Load Speed (LCP on 4G)</text>
          <text x="438" y="142" textAnchor="end" fill="#FA5B0F" fontSize="13" fontWeight="700">0.8 sec</text>
          <rect x="40" y="152" width="398" height="10" rx="5" fill="var(--surface-2)" />
          <rect x="40" y="152" width="365" height="10" rx="5" fill="#FA5B0F" />

          <text x="40" y="196" fill="var(--fg)" fontSize="13" fontWeight="600">SEO, JSON-LD &amp; AI Discovery Readiness</text>
          <text x="438" y="196" textAnchor="end" fill="#27D3C2" fontSize="13" fontWeight="700">100% Built-In</text>
          <rect x="40" y="206" width="398" height="10" rx="5" fill="var(--surface-2)" />
          <rect x="40" y="206" width="398" height="10" rx="5" fill="#27D3C2" />

          {/* Right Panel: Typical Template */}
          <rect x="496" y="16" width="448" height="232" rx="18" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="520" y="50" fill="var(--fg-muted)" fontSize="12" fontWeight="700">TYPICAL BLOATED THEME / PLUGIN SITE</text>

          <text x="520" y="88" fill="var(--fg-muted)" fontSize="13" fontWeight="600">Lighthouse Mobile Performance</text>
          <text x="918" y="88" textAnchor="end" fill="var(--fg-muted)" fontSize="13" fontWeight="700">54 / 100</text>
          <rect x="520" y="98" width="398" height="10" rx="5" fill="var(--surface-2)" />
          <rect x="520" y="98" width="215" height="10" rx="5" fill="#64748B" />

          <text x="520" y="142" fill="var(--fg-muted)" fontSize="13" fontWeight="600">Page Load Speed (LCP on 4G)</text>
          <text x="918" y="142" textAnchor="end" fill="var(--fg-muted)" fontSize="13" fontWeight="700">4.2 sec</text>
          <rect x="520" y="152" width="398" height="10" rx="5" fill="var(--surface-2)" />
          <rect x="520" y="152" width="120" height="10" rx="5" fill="#64748B" />

          <text x="520" y="196" fill="var(--fg-muted)" fontSize="13" fontWeight="600">SEO, JSON-LD &amp; AI Discovery Readiness</text>
          <text x="918" y="196" textAnchor="end" fill="var(--fg-muted)" fontSize="13" fontWeight="700">Plugin Dependent</text>
          <rect x="520" y="206" width="398" height="10" rx="5" fill="var(--surface-2)" />
          <rect x="520" y="206" width="160" height="10" rx="5" fill="#64748B" />
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border-token bg-surface p-6 sm:p-10 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#FA5B0F]">Search &amp; AI Citation Infographic</p>
          <h3 className="mt-1 text-xl sm:text-2xl font-bold text-fg">How Dodail Wins Both Google Organic &amp; ChatGPT Recommendations</h3>
        </div>
        <span className="rounded-full border border-border-token bg-bg px-3 py-1 font-mono text-[11px] text-fg-muted">
          SEO + Local Pack + GEO Flywheel
        </span>
      </div>

      <svg viewBox="0 0 960 270" className="w-full h-auto" role="img" aria-label="Dual-engine SEO and GEO flywheel infographic showing Technical SEO, High-Intent Content, Entity Schema, and Local Authority driving Google rankings and ChatGPT citations">
        <defs>
          <linearGradient id="seoCurve" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FA5B0F" />
            <stop offset="100%" stopColor="#27D3C2" />
          </linearGradient>
        </defs>

        {/* 4 Stage Cards */}
        {[
          { x: 20, step: "01", title: "Technical Crawl", sub: "98+ CWV, 301s, sitemaps", accent: "#FA5B0F" },
          { x: 255, step: "02", title: "Entity & GEO", sub: "JSON-LD, llms.txt, facts", accent: "#FFB547" },
          { x: 490, step: "03", title: "Money Content", sub: "1,400w hubs & INR guides", accent: "#27D3C2" },
          { x: 725, step: "04", title: "Local Authority", sub: "GBP, Clutch & case ROI", accent: "#FA5B0F" },
        ].map((card, idx) => (
          <g key={card.step}>
            <rect x={card.x} y="24" width="215" height="106" rx="16" fill="var(--bg)" stroke="var(--border-strong)" strokeWidth="1.5" />
            <rect x={card.x + 16} y="40" width="34" height="22" rx="8" fill={card.accent} fillOpacity="0.16" />
            <text x={card.x + 33} y="55" textAnchor="middle" fill={card.accent} fontSize="11" fontWeight="700">{card.step}</text>
            <text x={card.x + 16} y="86" fill="var(--fg)" fontSize="15" fontWeight="700">{card.title}</text>
            <text x={card.x + 16} y="108" fill="var(--fg-muted)" fontSize="11.5">{card.sub}</text>
            {idx < 3 && (
              <path d={`M${card.x + 215} 77 L${card.x + 235} 77`} stroke="url(#seoCurve)" strokeWidth="2.5" />
            )}
          </g>
        ))}

        {/* Bottom Output Bar */}
        <rect x="20" y="162" width="920" height="86" rx="18" fill="var(--bg)" stroke="url(#seoCurve)" strokeWidth="2" />
        <text x="480" y="192" textAnchor="middle" fill="#FA5B0F" fontSize="11" fontWeight="700">COMPOUNDING DISCOVERY OUTCOMES</text>
        <text x="175" y="224" textAnchor="middle" fill="var(--fg)" fontSize="13.5" fontWeight="700">Google Top-3 Organic</text>
        <text x="480" y="224" textAnchor="middle" fill="var(--fg)" fontSize="13.5" fontWeight="700">ChatGPT &amp; Perplexity Citations</text>
        <text x="785" y="224" textAnchor="middle" fill="var(--fg)" fontSize="13.5" fontWeight="700">Hyderabad Google Maps Pack</text>
      </svg>
    </div>
  );
}

export function ServiceDeepDive({ slug }: { slug: ServiceSlug }) {
  const data = SERVICE_GUIDES[slug];
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 space-y-20">
      <JsonLd data={faqSchema} />

      {/* Section 1: Infographic + Before/After Metrics */}
      <section className="space-y-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="h-px w-7 bg-[#FA5B0F]" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#FA5B0F]">{data.kicker}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg leading-tight">{data.heading}</h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-fg-muted">{data.intro}</p>
        </div>

        <ServiceInfographic slug={slug} />

        {/* Before / After Impact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.metrics.map((m) => (
            <div key={m.label} className="rounded-2xl border border-border-token bg-surface p-5">
              <p className="text-xs font-mono uppercase tracking-wider text-fg-muted">{m.label}</p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-xs line-through text-fg-subtle">{m.before}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#FA5B0F] shrink-0" />
                <span className="text-xl font-bold text-fg">{m.after}</span>
              </div>
              <p className="mt-2 text-xs text-fg-muted">{m.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Concrete Industry Workflows / Pillars */}
      <section className="space-y-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-fg">{data.useCasesTitle}</h2>
          <p className="mt-3 text-base text-fg-muted leading-relaxed">{data.useCasesIntro}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.useCases.map((u) => (
            <article key={u.title} className="rounded-2xl border border-border-token bg-surface p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#FA5B0F]">
                  <Layers className="h-3.5 w-3.5" />
                  {u.sector}
                </span>
                <h3 className="mt-2.5 text-xl font-bold text-fg tracking-tight">{u.title}</h3>
                <p className="mt-3 text-sm text-fg-muted leading-relaxed">
                  <strong className="text-fg">Challenge:</strong> {u.problem}
                </p>
                <p className="mt-2.5 text-sm text-fg-muted leading-relaxed">
                  <strong className="text-fg">Dodail Architecture:</strong> {u.solution}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border-token flex items-start gap-2 text-xs font-medium text-fg">
                <TrendingUp className="h-4 w-4 text-[#27D3C2] shrink-0 mt-0.5" />
                <span>{u.outcome}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Transparent INR Investment Benchmarks */}
      <section className="space-y-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-fg">{data.tiersTitle}</h2>
          <p className="mt-3 text-base text-fg-muted leading-relaxed">{data.tiersIntro}</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {data.tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl border p-6 sm:p-7 flex flex-col justify-between ${
                tier.highlighted
                  ? "border-[#FA5B0F] bg-surface shadow-lg shadow-[#FA5B0F]/10"
                  : "border-border-token bg-surface"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-fg">{tier.name}</h3>
                  {tier.highlighted && (
                    <span className="rounded-full bg-[#FA5B0F]/15 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#FA5B0F]">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-fg tracking-tight">{tier.price}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono text-fg-muted">
                  <Clock className="h-3.5 w-3.5 text-[#FA5B0F]" />
                  Typical timeline: {tier.timeline}
                </p>
                <p className="mt-3 text-sm text-fg-muted leading-relaxed">{tier.fit}</p>

                <ul className="mt-5 space-y-2.5 border-t border-border-token pt-5 text-sm text-fg-muted">
                  {tier.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#FA5B0F] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4">
                <Button href="/consultation" variant={tier.highlighted ? "primary" : "outline"} className="w-full">
                  Request Scoping Call
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Structured FAQs (Google + AI Citation Ready) */}
      <section className="space-y-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#FA5B0F] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            Frequently Asked Questions
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-fg">
            Direct answers for founders and technical buyers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.faqs.map((faq) => (
            <div key={faq.q} className="rounded-2xl border border-border-token bg-surface p-6">
              <h3 className="text-base font-bold text-fg leading-snug">{faq.q}</h3>
              <p className="mt-2.5 text-sm text-fg-muted leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-token bg-surface p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[#27D3C2] shrink-0" />
            <p className="text-sm text-fg-muted">
              Explore our verified <Link href="/work" className="font-semibold text-[#FA5B0F] underline underline-offset-4">case studies</Link>,{" "}
              <Link href="/industries" className="font-semibold text-[#FA5B0F] underline underline-offset-4">industry solutions</Link>, or{" "}
              <Link href="/blog" className="font-semibold text-[#FA5B0F] underline underline-offset-4">engineering guides</Link>.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-fg-muted">
            <Zap className="h-3.5 w-3.5 text-[#FA5B0F]" />
            Hyderabad HQ · India, UAE &amp; USA
          </span>
        </div>
      </section>
    </div>
  );
}
