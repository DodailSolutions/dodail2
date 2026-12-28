import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";

/** Development-only living style guide. 404 in production, never indexed. Safe to delete: `rm -r src/app/dev/design-system`. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

const swatches = [
  ["--bg", "Page"], ["--surface", "Surface"], ["--surface-2", "Surface 2"], ["--fg", "Text"],
  ["--fg-muted", "Text muted"], ["--accent-fill", "Accent"], ["--accent-fill-strong", "Accent AA"],
  ["--danger", "Danger"], ["--success", "Success"], ["--warning", "Warning"], ["--info", "Info"],
];

// Sample rows are UI-demo labels only and are never persisted or shown on public pages.
const sample = [
  { id: "1", name: "Sample row A", status: "New", value: "1,200" },
  { id: "2", name: "Sample row B", status: "Qualified", value: "8,400" },
];

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto max-w-5xl space-y-12 px-5 py-12 text-fg">
      <header>
        <h1 className="font-display text-[length:var(--text-3xl)] font-bold tracking-tight">Dodail design system</h1>
        <p className="mt-2 max-w-prose text-fg-muted">Living reference for tokens and primitives. Toggle the theme and resize to 320px to check each component.</p>
      </header>

      <section aria-labelledby="ds-colour">
        <h2 id="ds-colour" className="mb-4 text-[length:var(--text-xl)] font-semibold">Colour tokens</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {swatches.map(([v, label]) => (
            <li key={v} className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border-token p-2">
              <span className="h-10 w-10 shrink-0 rounded-[var(--radius-sm)] border border-border-token" style={{ background: `var(${v})` }} />
              <span className="min-w-0 text-xs"><span className="block font-semibold">{label}</span><code className="text-fg-muted">{v}</code></span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ds-type">
        <h2 id="ds-type" className="mb-4 text-[length:var(--text-xl)] font-semibold">Type scale</h2>
        {(["3xl", "2xl", "xl", "lg", "base", "sm"] as const).map((s) => (
          <p key={s} style={{ fontSize: `var(--text-${s})` }} className="mb-1">text-{s}: Build systems that run your business</p>
        ))}
      </section>

      <section aria-labelledby="ds-buttons" className="space-y-4">
        <h2 id="ds-buttons" className="text-[length:var(--text-xl)] font-semibold">Buttons and badges</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button><Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-2"><Badge>Orange</Badge><Badge variant="navy">Navy</Badge><Badge variant="outline">Outline</Badge></div>
      </section>

      <section aria-labelledby="ds-forms" className="space-y-4">
        <h2 id="ds-forms" className="text-[length:var(--text-xl)] font-semibold">Form fields</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ds-name" label="Full name" required hint="As on your business card.">{(a) => <Input {...a} placeholder="Your name" />}</Field>
          <Field id="ds-email" label="Email" required error="Enter a valid email address.">{(a) => <Input {...a} type="email" invalid defaultValue="not-an-email" />}</Field>
          <Field id="ds-service" label="Service">{(a) => <Select {...a}><option>Website development</option><option>SEO</option><option>AI automation</option></Select>}</Field>
          <Field id="ds-msg" label="Project details" className="sm:col-span-2">{(a) => <Textarea {...a} />}</Field>
        </div>
      </section>

      <section aria-labelledby="ds-table" className="space-y-4">
        <h2 id="ds-table" className="text-[length:var(--text-xl)] font-semibold">Responsive table</h2>
        <DataTable
          caption="Sample table"
          rows={sample}
          rowKey={(r) => r.id}
          columns={[
            { key: "name", header: "Name", cell: (r) => r.name },
            { key: "status", header: "Status", cell: (r) => <Badge variant="navy">{r.status}</Badge> },
            { key: "value", header: "Value", numeric: true, cell: (r) => r.value },
          ]}
        />
      </section>

      <section aria-labelledby="ds-alerts" className="space-y-3">
        <h2 id="ds-alerts" className="text-[length:var(--text-xl)] font-semibold">Alerts and cards</h2>
        <Alert tone="info" title="Information">Neutral status message.</Alert>
        <Alert tone="success" title="Saved">Your changes were stored.</Alert>
        <Alert tone="warning" title="Needs review">An integration is not connected yet.</Alert>
        <Alert tone="danger" title="Failed">The request could not be completed.</Alert>
        <Card><p className="font-semibold">Card</p><p className="text-sm text-fg-muted">One surface style, one hover behaviour.</p></Card>
      </section>
    </main>
  );
}
