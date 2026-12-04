import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "cn"

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  loading = false,
  footer,
  className,
}: {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  loading?: boolean
  footer?: ReactNode
  className?: string
}) {
  return (
    <Card className={cn("gap-3", className)}>
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-4" />
        </span>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <span className="font-heading text-2xl font-semibold tabular-nums">
            {value}
          </span>
        )}
        {loading ? (
          <Skeleton className="h-3 w-32" />
        ) : (
          <>
            {description ? (
              <span className="text-xs text-muted-foreground">{description}</span>
            ) : null}
            {footer}
          </>
        )}
      </CardContent>
    </Card>
  )
}
