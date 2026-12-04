"use client"

import { RefreshCcwIcon, TriangleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "cn"

/** Shown when a service call rejects, so a screen is never silently blank. */
export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center",
        className
      )}
    >
      <TriangleAlertIcon className="size-5 text-destructive" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">Unable to load this data</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCcwIcon />
          Try again
        </Button>
      ) : null}
    </div>
  )
}

/** Table-shaped placeholder shown while a module loads. */
export function TableSkeleton({
  rows = 6,
  columns = 6,
  className,
}: {
  rows?: number
  columns?: number
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2.5 p-1", className)} aria-busy="true">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-4">
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <Skeleton
              key={columnIndex}
              className={cn("h-4", columnIndex === 0 ? "w-24" : "flex-1")}
            />
          ))}
        </div>
      ))}
      <span className="sr-only">Loading records</span>
    </div>
  )
}

/** Block placeholder used by cards and detail panels. */
export function ContentSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("h-32 w-full", className)} aria-busy="true" />
}
