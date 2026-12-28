import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Accessible form primitives. Label is always visible and programmatically tied to the control;
 * hint/error are linked with aria-describedby; error state sets aria-invalid. 44px touch targets.
 */

const controlBase =
  "block w-full min-h-[var(--touch-target)] rounded-[var(--radius-md)] border bg-surface px-3.5 py-2.5 text-[length:var(--text-base)] text-fg placeholder:text-fg-subtle transition-colors duration-[var(--dur-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:opacity-60 disabled:cursor-not-allowed";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: (a11y: React.AriaAttributes & { id: string; required?: boolean }) => React.ReactNode;
}

export function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-fg">
        {label}
        {required && <span aria-hidden="true" className="ml-0.5 text-[var(--danger)]">*</span>}
      </label>
      {children({ id, required, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && !error && <p id={hintId} className="text-xs text-fg-muted">{hint}</p>}
      {error && <p id={errorId} role="alert" className="text-xs font-medium text-[var(--danger)]">{error}</p>}
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, invalid, ...props }, ref) => (
  <input ref={ref} className={cn(controlBase, invalid ? "border-[var(--danger)]" : "border-border-token", className)} {...props} />
));
Input.displayName = "Input";

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, invalid, rows = 4, ...props }, ref) => (
  <textarea ref={ref} rows={rows} className={cn(controlBase, "resize-y", invalid ? "border-[var(--danger)]" : "border-border-token", className)} {...props} />
));
Textarea.displayName = "Textarea";

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean };
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ className, invalid, children, ...props }, ref) => (
  <select ref={ref} className={cn(controlBase, "appearance-auto", invalid ? "border-[var(--danger)]" : "border-border-token", className)} {...props}>
    {children}
  </select>
));
Select.displayName = "Select";
