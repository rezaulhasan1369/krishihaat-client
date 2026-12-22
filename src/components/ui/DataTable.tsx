import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Column<T> { key: string; header: string; cell: (row: T) => ReactNode; className?: string; /** Rendered as the card heading on small screens. */ primary?: boolean }

interface Props<T> { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; caption: string; empty?: ReactNode }

/** One table for every dashboard: real <table> from md up, stacked cards below md. */
export function DataTable<T>({ columns, rows, rowKey, caption, empty }: Props<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>;
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const rest = columns.filter((c) => c !== primary);
  return (
    <>
      <div role="region" aria-label={`${caption} (scrollable table)`} tabIndex={0} className="hidden overflow-x-auto rounded-2xl border border-line bg-white shadow-card outline-none focus-visible:ring-2 focus-visible:ring-forest md:block">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-ivory">
            <tr>{columns.map((c) => <th key={c.key} scope="col" className={cn("text-table-label whitespace-nowrap px-4 py-3", c.className)}>{c.header}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={rowKey(r)} className="transition-colors hover:bg-ivory/70">
                {columns.map((c) => <td key={c.key} className={cn("px-4 py-3 align-middle", c.className)}>{c.cell(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden" aria-label={caption}>
        {rows.map((r) => (
          <li key={rowKey(r)} className="rounded-2xl border border-line bg-white p-4 shadow-card">
            <div className="mb-3 border-b border-line pb-3 font-semibold">{primary.cell(r)}</div>
            <dl className="space-y-2.5">
              {rest.map((c) => (
                <div key={c.key} className="flex items-center justify-between gap-4 text-sm">
                  <dt className="text-meta shrink-0 font-semibold text-muted">{c.header}</dt>
                  <dd className="min-w-0 text-right">{c.cell(r)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
