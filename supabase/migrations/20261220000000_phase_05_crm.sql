-- Phase 5: Relational CRM schema (Dodail Business Control Centre)
-- Additive migration only. PII tables have RLS enabled with service_role access only (no public read).

CREATE TABLE IF NOT EXISTS public.crm_companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT,
  industry TEXT,
  size TEXT,
  city TEXT,
  country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  normalized_email TEXT NOT NULL,
  phone TEXT,
  normalized_phone TEXT,
  whatsapp_number TEXT,
  company_name TEXT,
  company_id TEXT REFERENCES public.crm_companies(id) ON DELETE SET NULL,
  job_title TEXT,
  country TEXT,
  city TEXT,
  industry TEXT,
  service_interest TEXT,
  budget TEXT,
  timeline TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  priority TEXT NOT NULL DEFAULT 'medium',
  score INTEGER NOT NULL DEFAULT 50,
  owner_email TEXT NOT NULL DEFAULT 'team@dodail.com',
  deal_value NUMERIC(14, 2),
  external_source TEXT,
  external_id TEXT,
  idempotency_key TEXT,
  attribution JSONB NOT NULL DEFAULT '{}'::jsonb,
  consent JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes_summary TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  follow_up_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_leads_norm_email ON public.crm_leads(normalized_email);
CREATE INDEX IF NOT EXISTS idx_crm_leads_norm_phone ON public.crm_leads(normalized_phone) WHERE normalized_phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_crm_leads_status ON public.crm_leads(status);
CREATE INDEX IF NOT EXISTS idx_crm_leads_owner ON public.crm_leads(owner_email);
CREATE UNIQUE INDEX IF NOT EXISTS uq_crm_leads_external ON public.crm_leads(external_source, external_id) WHERE external_source IS NOT NULL AND external_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_crm_leads_idempotency ON public.crm_leads(idempotency_key) WHERE idempotency_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.crm_deals (
  id TEXT PRIMARY KEY,
  lead_id TEXT REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  company_id TEXT REFERENCES public.crm_companies(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  value_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  country TEXT,
  service TEXT,
  stage TEXT NOT NULL DEFAULT 'Discovery',
  probability INTEGER NOT NULL DEFAULT 25,
  expected_close_date TEXT,
  lost_reason TEXT,
  owner_email TEXT NOT NULL DEFAULT 'team@dodail.com',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_deals_stage ON public.crm_deals(stage);
CREATE INDEX IF NOT EXISTS idx_crm_deals_lead ON public.crm_deals(lead_id);

CREATE TABLE IF NOT EXISTS public.crm_activities (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES public.crm_leads(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  performed_by TEXT NOT NULL,
  scheduled_for TIMESTAMPTZ,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  source_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_activities_lead ON public.crm_activities(lead_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.crm_tasks (
  id TEXT PRIMARY KEY,
  lead_id TEXT REFERENCES public.crm_leads(id) ON DELETE CASCADE,
  deal_id TEXT REFERENCES public.crm_deals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_at TIMESTAMPTZ,
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.crm_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages crm_companies" ON public.crm_companies FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role manages crm_leads" ON public.crm_leads FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role manages crm_deals" ON public.crm_deals FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role manages crm_activities" ON public.crm_activities FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role manages crm_tasks" ON public.crm_tasks FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role manages crm_audit_logs" ON public.crm_audit_logs FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
