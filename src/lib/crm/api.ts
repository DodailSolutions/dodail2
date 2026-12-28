import fs from "fs";
import path from "path";
import { Lead, Company, Deal, Activity, LeadDuplicateMatch, UTMAttribution, LeadStatus, PipelineStage } from "./types";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";

const CRM_STORE_FILE = path.join(process.cwd(), "crm-store.json");

interface CRMStore {
  leads: Lead[];
  companies: Company[];
  deals: Deal[];
  activities: Activity[];
  auditLogs: Array<{ action: string; entity_id: string; user: string; timestamp: string; details?: any }>;
}

// Real CRM records only: never pre-seed fabricated companies, leads, or deals.
const defaultStore: CRMStore = {
  leads: [],
  companies: [],
  deals: [],
  activities: [],
  auditLogs: [],
};

async function readCRMStoreAsync(): Promise<CRMStore> {
  if (isSupabaseConfigured) {
    try {
      const [leadsRes, companiesRes, dealsRes, actRes] = await Promise.all([
        supabaseAdmin.from("crm_leads").select("*").order("created_at", { ascending: false }),
        supabaseAdmin.from("crm_companies").select("*").order("created_at", { ascending: false }),
        supabaseAdmin.from("crm_deals").select("*").order("created_at", { ascending: false }),
        supabaseAdmin.from("crm_activities").select("*").order("created_at", { ascending: false }),
      ]);
      if (!leadsRes.error && !dealsRes.error && !actRes.error) {
        return {
          leads: (leadsRes.data ?? []) as Lead[],
          companies: (companiesRes.data ?? []) as Company[],
          deals: (dealsRes.data ?? []) as Deal[],
          activities: (actRes.data ?? []) as Activity[],
          auditLogs: [],
        };
      }
    } catch {
      // Fall back to local store if tables are not migrated yet.
    }
  }
  return readCRMStore();
}

async function persistLead(lead: Lead) {
  if (!isSupabaseConfigured) return;
  try {
    await supabaseAdmin.from("crm_leads").upsert(lead, { onConflict: "id" });
  } catch { /* fallback handled by local store */ }
}

async function persistDeal(deal: Deal) {
  if (!isSupabaseConfigured) return;
  try {
    await supabaseAdmin.from("crm_deals").upsert(deal, { onConflict: "id" });
  } catch { /* fallback handled by local store */ }
}

async function persistActivity(activity: Activity) {
  if (!isSupabaseConfigured) return;
  try {
    await supabaseAdmin.from("crm_activities").upsert(activity, { onConflict: "id" });
  } catch { /* fallback handled by local store */ }
}

function readCRMStore(): CRMStore {
  try {
    if (fs.existsSync(CRM_STORE_FILE)) {
      const data = fs.readFileSync(CRM_STORE_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (e) {}
  return defaultStore;
}

function writeCRMStore(store: CRMStore) {
  try {
    fs.writeFileSync(CRM_STORE_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write CRM store:", e);
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhone(phone?: string): string {
  if (!phone) return "";
  return phone.replace(/[^0-9]/g, "");
}

// ================= LEADS API =================

export async function getAllLeads(filter?: { status?: string; search?: string }): Promise<Lead[]> {
  const store = await readCRMStoreAsync();
  let list = store.leads.filter((l) => !l.merged_into_id);

  if (filter?.status && filter.status !== "all") {
    list = list.filter((l) => l.status === filter.status);
  }
  if (filter?.search) {
    const q = filter.search.toLowerCase();
    list = list.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.company_name && l.company_name.toLowerCase().includes(q))
    );
  }

  return list;
}

export async function getLeadById(id: string): Promise<{ lead: Lead; activities: Activity[]; deals: Deal[] } | null> {
  const store = await readCRMStoreAsync();
  const lead = store.leads.find((l) => l.id === id);
  if (!lead) return null;

  const activities = store.activities.filter((a) => a.lead_id === id);
  const deals = store.deals.filter((d) => d.lead_id === id);

  return { lead, activities, deals };
}

export async function createLeadFromSubmission(params: {
  name: string;
  email: string;
  phone?: string;
  company_name?: string;
  message?: string;
  attribution?: UTMAttribution;
  consent?: { marketing_consent: boolean; terms_agreed: boolean };
  userEmail?: string;
}): Promise<{ lead: Lead; isDuplicate: boolean; duplicateId?: string }> {
  const store = await readCRMStoreAsync();
  const now = new Date().toISOString();
  const normEmail = normalizeEmail(params.email);
  const normPhone = normalizePhone(params.phone);

  // Check duplicate
  const existing = store.leads.find(
    (l) =>
      !l.merged_into_id &&
      (l.normalized_email === normEmail || (normPhone && l.normalized_phone === normPhone))
  );

  if (existing) {
    // Add activity to existing lead rather than creating silent duplicate
    const act: Activity = {
      id: `act-${Date.now()}`,
      lead_id: existing.id,
      type: "form_submission",
      title: "Re-submitted Public Contact Form",
      description: params.message || "Customer submitted another inquiry.",
      performed_by: "System",
      completed: true,
      created_at: now,
    };
    store.activities.unshift(act);
    existing.last_activity_at = now;
    writeCRMStore(store);
    await Promise.all([persistLead(existing), persistActivity(act)]);

    return { lead: existing, isDuplicate: true, duplicateId: existing.id };
  }

  const newLead: Lead = {
    id: `lead-${Date.now()}`,
    name: params.name.trim(),
    email: params.email.trim(),
    normalized_email: normEmail,
    phone: params.phone?.trim(),
    normalized_phone: normPhone,
    company_name: params.company_name?.trim() || "Independent / Direct",
    status: "new",
    score: 50,
    owner_email: params.userEmail || "team@dodail.com",
    attribution: params.attribution || { landing_page: "/contact" },
    consent: {
      marketing_consent: params.consent?.marketing_consent ?? true,
      terms_agreed: params.consent?.terms_agreed ?? true,
      consent_timestamp: now,
    },
    notes_summary: params.message || "",
    tags: ["Inbound Form"],
    created_at: now,
    updated_at: now,
    last_activity_at: now,
  };

  store.leads.unshift(newLead);

  // Add initial activity
  const act: Activity = {
    id: `act-${Date.now()}`,
    lead_id: newLead.id,
    type: "form_submission",
    title: "Initial Form Submission",
    description: params.message || "Contact form submission received.",
    performed_by: "System",
    completed: true,
    created_at: now,
  };
  store.activities.unshift(act);

  store.auditLogs.unshift({
    action: "CREATE_LEAD",
    entity_id: newLead.id,
    user: "public_form",
    timestamp: now,
  });

  writeCRMStore(store);
  await Promise.all([persistLead(newLead), persistActivity(act)]);
  return { lead: newLead, isDuplicate: false };
}

export async function updateLead(id: string, updates: Partial<Lead>, userEmail: string = "admin@dodail.com"): Promise<Lead | null> {
  const store = readCRMStore();
  const idx = store.leads.findIndex((l) => l.id === id);
  if (idx < 0) return null;

  const prev = store.leads[idx];
  const now = new Date().toISOString();

  // If status changed, record activity
  if (updates.status && updates.status !== prev.status) {
    store.activities.unshift({
      id: `act-${Date.now()}`,
      lead_id: id,
      type: "status_change",
      title: `Status changed to ${updates.status}`,
      description: `Updated by ${userEmail}`,
      performed_by: userEmail,
      completed: true,
      created_at: now,
    });
  }

  const updated: Lead = {
    ...prev,
    ...updates,
    updated_at: now,
    last_activity_at: now,
  };

  store.leads[idx] = updated;
  writeCRMStore(store);
  return updated;
}

export async function mergeLeads(sourceId: string, targetId: string, userEmail: string = "admin@dodail.com"): Promise<Lead | null> {
  const store = readCRMStore();
  const source = store.leads.find((l) => l.id === sourceId);
  const target = store.leads.find((l) => l.id === targetId);
  if (!source || !target) return null;

  const now = new Date().toISOString();

  // Re-link activities
  store.activities.forEach((act) => {
    if (act.lead_id === sourceId) {
      act.lead_id = targetId;
    }
  });

  // Re-link deals
  store.deals.forEach((deal) => {
    if (deal.lead_id === sourceId) {
      deal.lead_id = targetId;
    }
  });

  // Mark source as merged
  source.merged_into_id = targetId;
  source.is_duplicate = true;

  // Combine tags
  target.tags = Array.from(new Set([...target.tags, ...source.tags]));
  target.updated_at = now;

  store.auditLogs.unshift({
    action: "MERGE_LEADS",
    entity_id: targetId,
    user: userEmail,
    timestamp: now,
    details: { merged_from: sourceId },
  });

  writeCRMStore(store);
  return target;
}

// ================= DEALS & PIPELINE API =================

export async function getAllDeals(): Promise<Deal[]> {
  const store = await readCRMStoreAsync();
  return store.deals;
}

export async function updateDealStage(dealId: string, newStage: PipelineStage, userEmail: string = "admin@dodail.com"): Promise<Deal | null> {
  const store = await readCRMStoreAsync();
  const deal = store.deals.find((d) => d.id === dealId);
  if (!deal) return null;

  deal.stage = newStage;
  deal.updated_at = new Date().toISOString();

  if (deal.lead_id) {
    store.activities.unshift({
      id: `act-${Date.now()}`,
      lead_id: deal.lead_id,
      type: "status_change",
      title: `Opportunity Stage: ${newStage}`,
      description: `Deal "${deal.title}" moved to ${newStage} by ${userEmail}`,
      performed_by: userEmail,
      completed: true,
      created_at: new Date().toISOString(),
    });
  }

  writeCRMStore(store);
  await persistDeal(deal);
  return deal;
}

export async function saveDeal(deal: Partial<Deal>, userEmail: string = "admin@dodail.com"): Promise<Deal> {
  const store = await readCRMStoreAsync();
  const now = new Date().toISOString();
  const existingIdx = store.deals.findIndex((d) => d.id === deal.id);

  let item: Deal;
  if (existingIdx >= 0) {
    item = { ...store.deals[existingIdx], ...deal, updated_at: now };
    store.deals[existingIdx] = item;
  } else {
    item = {
      id: deal.id || `deal-${Date.now()}`,
      lead_id: deal.lead_id,
      company_id: deal.company_id,
      title: deal.title || "Untitled Deal",
      value_amount: deal.value_amount || 0,
      currency: deal.currency || "INR",
      stage: deal.stage || "Discovery",
      probability: deal.probability || 30,
      owner_email: deal.owner_email || userEmail,
      created_at: now,
      updated_at: now,
    };
    store.deals.unshift(item);
  }

  writeCRMStore(store);
  await persistDeal(item);
  return item;
}

// ================= ACTIVITIES API =================

export async function addLeadActivity(activity: Partial<Activity>): Promise<Activity> {
  const store = await readCRMStoreAsync();
  const act: Activity = {
    id: activity.id || `act-${Date.now()}`,
    lead_id: activity.lead_id || "",
    type: activity.type || "note",
    title: activity.title || "Activity logged",
    description: activity.description,
    performed_by: activity.performed_by || "admin@dodail.com",
    completed: activity.completed ?? true,
    created_at: new Date().toISOString(),
  };

  store.activities.unshift(act);

  // Update lead last_activity_at
  const lead = store.leads.find((l) => l.id === act.lead_id);
  if (lead) {
    lead.last_activity_at = act.created_at;
  }

  writeCRMStore(store);
  await persistActivity(act);
  return act;
}

// ================= CRM METRICS SUMMARY =================

export async function getCRMSummary() {
  const store = await readCRMStoreAsync();
  const activeLeads = store.leads.filter((l) => !l.merged_into_id);
  
  const totalLeads = activeLeads.length;
  const qualifiedLeads = activeLeads.filter((l) => ["qualified", "proposal_sent", "converted"].includes(l.status)).length;
  const totalPipelineValue = store.deals.reduce((acc, d) => acc + d.value_amount, 0);

  // Leads by Source
  const bySource: Record<string, number> = {};
  activeLeads.forEach((l) => {
    const src = l.attribution?.utm_source || "direct";
    bySource[src] = (bySource[src] || 0) + 1;
  });

  // Leads by Status
  const byStatus: Record<string, number> = {};
  activeLeads.forEach((l) => {
    byStatus[l.status] = (byStatus[l.status] || 0) + 1;
  });

  // Deals by Stage
  const byStage: Record<string, { count: number; value: number }> = {
    "Discovery": { count: 0, value: 0 },
    "Architecture Review": { count: 0, value: 0 },
    "Proposal Sent": { count: 0, value: 0 },
    "Negotiation": { count: 0, value: 0 },
    "Won": { count: 0, value: 0 },
    "Lost": { count: 0, value: 0 },
  };
  store.deals.forEach((d) => {
    if (byStage[d.stage]) {
      byStage[d.stage].count += 1;
      byStage[d.stage].value += d.value_amount;
    }
  });

  return {
    totalLeads,
    qualifiedLeads,
    totalPipelineValue,
    bySource,
    byStatus,
    byStage,
  };
}
