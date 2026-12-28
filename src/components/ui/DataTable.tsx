import * as React from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Right-align numeric columns. */
  numeric?: boolean;
}

interface DataTableProps<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  className?: string;
}

/**
 * Responsive table: a real <table> from 768px up; below that each row becomes a labelled card
 * (same DOM, CSS-only), so there is no horizontal overflow at 320px and screen readers keep table semantics.
 */
export function DataTable<T>({ caption, columns, rows, rowKey, emptyMessage = "Nothing to show yet.", className }: DataTableProps<T>) {
  if (rows.length === 0) {
    return <p className="rounded-[var(--radius-md)] border border-dashed border-border-token p-6 text-sm text-fg-muted">{emptyMessage}</p>;
  }
  return (
    <table className={cn("w-full border-collapse text-left text-sm", className)}>
      <caption className="sr-only">{caption}</caption>
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-border-strong text-xs uppercase tracking-wider text-fg-muted">
          {columns.map((c) => (
            <th key={c.key} scope="col" className={cn("px-3 py-2.5 font-semibold", c.numeric && "text-right")}>{c.header}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            className="mb-3 block rounded-[var(--radius-md)] border border-border-token bg-surface p-3 md:mb-0 md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent md:p-0"
          >
            {columns.map((c) => (
              <td
                key={c.key}
                data-label={c.header}
                className={cn(
                  "flex items-start justify-between gap-4 py-1.5 md:table-cell md:px-3 md:py-3",
                  "before:shrink-0 before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-fg-muted before:content-[attr(data-label)] md:before:hidden",
                  c.numeric && "md:text-right"
                )}
              >
                <span className="min-w-0 break-words text-right md:text-inherit">{c.cell(row)}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
