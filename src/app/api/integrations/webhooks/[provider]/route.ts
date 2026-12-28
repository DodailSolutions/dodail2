import { NextResponse } from "next/server";
import { createLeadFromSubmission } from "@/lib/crm/api";
import { verifyHmacSignature, verifyMetaSignature } from "@/lib/integrations/crypto";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";

const ALLOWED_PROVIDERS = new Set(["meta_lead_ads", "instagram", "linkedin", "whatsapp", "webhook"]);
const seenEvents = new Set<string>(); // In-memory fallback idempotency when Supabase isn't configured

function secretForProvider(provider: string): string | undefined {
  switch (provider) {
    case "meta_lead_ads":
    case "instagram":
    case "whatsapp":
      return process.env.META_APP_SECRET;
    case "linkedin":
      return process.env.LINKEDIN_CLIENT_SECRET;
    case "webhook":
      return process.env.WEBHOOK_SIGNING_SECRET;
    default:
      return undefined;
  }
}

/** Meta / Instagram / WhatsApp webhook verification handshake (hub.challenge). */
export async function GET(req: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  if (!ALLOWED_PROVIDERS.has(provider)) {
    return NextResponse.json({ error: "Unknown integration provider" }, { status: 404 });
  }
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.META_WEBHOOK_VERIFY_TOKEN;

  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ error: "Webhook verification failed" }, { status: 403 });
}

/** Signed, idempotent webhook ingestion for Meta Lead Ads, Instagram, LinkedIn, WhatsApp & generic webhooks. */
export async function POST(req: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  if (!ALLOWED_PROVIDERS.has(provider)) {
    return NextResponse.json({ error: "Unknown integration provider" }, { status: 404 });
  }

  const rawBody = await req.text();
  const secret = secretForProvider(provider);

  if (!secret) {
    return NextResponse.json(
      { error: `Integration secret is not configured for ${provider}.` },
      { status: 503 }
    );
  }

  const sigHeader = req.headers.get("x-hub-signature-256") || req.headers.get("x-dodail-signature");
  const signatureValid =
    provider === "meta_lead_ads" || provider === "instagram" || provider === "whatsapp"
      ? verifyMetaSignature(rawBody, sigHeader, secret)
      : verifyHmacSignature(rawBody, sigHeader, secret);

  if (!signatureValid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventId = String(
    payload.event_id ||
      payload.id ||
      req.headers.get("x-delivery-id") ||
      `${provider}-${Date.now()}`
  );
  const dedupKey = `${provider}:${eventId}`;

  // Idempotency check (Postgres first, memory fallback in local dev)
  if (isSupabaseConfigured) {
    const { data: existing } = await supabaseAdmin
      .from("webhook_events")
      .select("id")
      .eq("provider", provider)
      .eq("event_id", eventId)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ success: true, duplicate: true, event_id: eventId }, { status: 200 });
    }
  } else if (seenEvents.has(dedupKey)) {
    return NextResponse.json({ success: true, duplicate: true, event_id: eventId }, { status: 200 });
  }
  seenEvents.add(dedupKey);

  // Extract normalised lead fields when present on the webhook payload
  const leadData = (payload.lead as Record<string, unknown> | undefined) ?? payload;
  const email = typeof leadData.email === "string" ? leadData.email.trim() : "";
  const name = typeof leadData.name === "string" ? leadData.name.trim() : "";
  let leadId: string | undefined;
  let isDuplicateLead = false;

  if (email && name) {
    const res = await createLeadFromSubmission({
      name,
      email,
      phone: typeof leadData.phone === "string" ? leadData.phone : undefined,
      company_name: typeof leadData.company === "string" ? leadData.company : undefined,
      message: typeof leadData.message === "string" ? leadData.message : `Inbound via ${provider}`,
      attribution: {
        utm_source: provider,
        utm_medium: "webhook",
        utm_campaign: typeof leadData.campaign === "string" ? leadData.campaign : undefined,
        landing_page: `/integrations/${provider}`,
      },
      consent: {
        marketing_consent: Boolean(leadData.consent),
        terms_agreed: true,
      },
    });
    leadId = res.lead.id;
    isDuplicateLead = res.isDuplicate;
  }

  if (isSupabaseConfigured) {
    try {
      await supabaseAdmin.from("webhook_events").insert({
        id: `wh-${Date.now()}`,
        provider,
        event_id: eventId,
        signature_valid: true,
        status: "processed",
        payload,
        processed_at: new Date().toISOString(),
      });
    } catch { /* non-blocking if table not migrated yet */ }
  }

  return NextResponse.json(
    { success: true, provider, event_id: eventId, lead_id: leadId, is_duplicate_lead: isDuplicateLead },
    { status: 200 }
  );
}
