"use client"

import type { ReactNode } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProgressBar } from "@/components/shared/progress-bar"
import { formatNumber } from "@/lib/format"
import { cn } from "cn"

/** Titled panel used by every report block. */
export function ReportSection({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">{title}</CardTitle>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

/** Horizontal bar list used for "count by X" report breakdowns. */
export function CountList({
  rows,
  total,
  className,
}: {
  rows: { label: string; count: number }[]
  total: number
  className?: string
}) {
  if (rows.length === 0) {
    return <EmptyLine message="Nothing to show yet." />
  }
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {rows.map((row) => (
        <li key={row.label} className="flex items-center gap-3">
          <span className="w-40 shrink-0 truncate text-sm">{row.label}</span>
          <ProgressBar
            value={row.count}
            max={Math.max(total, 1)}
            className="flex-1"
            label={`${row.label}: ${row.count}`}
          />
          <span className="w-10 shrink-0 text-right text-sm font-medium tabular-nums">
            {formatNumber(row.count)}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function EmptyLine({ message }: { message: string }) {
  return <p className="py-4 text-sm text-muted-foreground">{message}</p>
}