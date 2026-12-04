"use client"

import type { ReactNode } from "react"

import { cn } from "cn"

/**
 * Toolbar above every data table: search and filters on the left, primary
 * action on the right. Collapses to one column on small screens.
 */
export function ListToolbar({
  children,
  actions,
  summary,
  className,
}: {
  children?: ReactNode
  actions?: ReactNode
  summary?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">{children}</div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      {summary ? <p className="text-xs text-muted-foreground">{summary}</p> : null}
    </div>
  )
}

/** Date counterpart of `SearchInput`, used to restrict a table to one day. */
export function DateFilter({
  value,
  onValueChange,
  label = "Filter by date",
}: {
  value: string
  onValueChange: (value: string) => void
  label?: string
}) {
  return (
    <div className="relative flex items-center gap-2">
      <input
        type="date"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-label={label}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onValueChange("")}
          aria-label="Clear date filter"
          className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Clear
        </button>
      ) : null}
    </div>
  )
}

/** Builds the `[{ label: "All", value: "All" }, ...]` option list filters need. */
export function withAllOption(
  values: readonly string[],
  allLabel = "All"
): { label: string; value: string }[] {
  return [{ label: allLabel, value: "All" }, ...values.map((value) => ({ label: value, value }))]
}