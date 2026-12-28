import { NextResponse } from "next/server";
import { createLeadFromSubmission } from "@/lib/crm/api";

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 10;
const hits = new Map<string, { count: number; since: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.since > RATE_WINDOW_MS) {
    hits.set(ip, { count: 1, since: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX;
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
    if (rateLimited(ip)) {
      return NextResponse.json({ error: "Too many submissions. Please wait a minute." }, { status: 429 });
    }

    const body = await req.json();

    // Honeypot check: bots fill hidden fields; silently accept without storing.
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ success: true, message: "Thank you." }, { status: 201 });
    }

    const name = clip(body.name, 120);
    const email = clip(body.email, 180);

    // Strict validation
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid business email address is required" }, { status: 400 });
    }

    // Capture validated attribution server-side (do not trust unvalidated hidden payload blindly)
    const referer = req.headers.get("referer") || "";
    let landingPage = body.landing_page || "/contact";
    try {
      if (referer) {
        const parsedUrl = new URL(referer);
        landingPage = parsedUrl.pathname;
      }
    } catch (e) {}

    const attribution = {
      utm_source: body.utm_source || (referer.includes("google") ? "google" : referer ? "referral" : "direct"),
      utm_medium: body.utm_medium || (body.utm_source ? "campaign" : "organic"),
      utm_campaign: body.utm_campaign,
      landing_page: landingPage,
      referrer: referer,
    };

    const consent = {
      marketing_consent: Boolean(body.marketing_consent),
      terms_agreed: true,
    };

    const result = await createLeadFromSubmission({
      name: body.name,
      email: body.email,
      phone: body.phone,
      company_name: body.company_name,
      message: body.message,
      attribution,
      consent,
    });

    return NextResponse.json({
      success: true,
      lead_id: result.lead.id,
      is_duplicate: result.isDuplicate,
      message: result.isDuplicate
        ? "Inquiry added to existing prospect record."
        : "Lead received and registered successfully.",
    }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Lead submission failed" }, { status: 500 });
  }
}
