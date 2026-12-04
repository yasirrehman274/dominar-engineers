import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import type { StatusTone } from "@/lib/status-tone"

const toneClasses: Record<StatusTone, string> = {
  success: "border-transparent bg-success/12 text-success",
  warning: "border-transparent bg-warning/14 text-warning",
  danger: "border-transparent bg-destructive/12 text-destructive",
  info: "border-transparent bg-info/12 text-info",
  neutral: "border-transparent bg-muted text-muted-foreground",
  primary: "border-transparent bg-primary/10 text-primary",
}

export function StatusBadge({
  status,
  tone,
  className,
}: {
  status: string
  tone?: StatusTone
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn(toneClasses[tone ?? "neutral"], className)}>
      {status}
    </Badge>
  )
}
