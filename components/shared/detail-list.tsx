import * as React from "react"
import { cn } from "cn"

export function DetailList({
  items,
  className,
  columns = 2,
}: {
  items: { label: string; value: React.ReactNode }[]
  className?: string
  columns?: 1 | 2 | 3
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-4",
        columns === 1 && "grid-cols-1",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-xs tracking-wide text-muted-foreground uppercase">
            {item.label}
          </dt>
          <dd className="min-w-0 truncate text-sm font-medium text-foreground">
            {item.value ?? "—"}
          </dd>
        </div>
      ))}
    </dl>
  )
}
