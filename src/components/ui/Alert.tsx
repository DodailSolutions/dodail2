import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  info: "border-[var(--info)] text-[var(--info)]",
  success: "border-[var(--success)] text-[var(--success)]",
  warning: "border-[var(--warning)] text-[var(--warning)]",
  danger: "border-[var(--danger)] text-[var(--danger)]",
};

/** Status message. Danger/warning use role="alert"; others use role="status". Colour is never the only signal (title text included). */
export function Alert({ tone = "info", title, children, className }: { tone?: Tone; title: string; children?: React.ReactNode; className?: string }) {
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn("rounded-[var(--radius-md)] border-l-4 bg-surface px-4 py-3 text-sm", tones[tone], className)}
    >
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-fg-muted">{children}</div>}
    </div>
  );
}
