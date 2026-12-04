"use client"

import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { cn } from "cn"
import { buttonVariants } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export interface RowAction {
  label: string
  icon: LucideIcon
  href?: string
  onSelect?: () => void
  variant?: "default" | "destructive"
  hidden?: boolean
}

/** Inline row actions used by every table's Actions column. */
export function RowActions({
  actions,
  label = "Row actions",
}: {
  actions: RowAction[]
  label?: string
}) {
  const visible = actions.filter((action) => !action.hidden)
  if (visible.length === 0) {
    return <span className="text-muted-foreground">—</span>
  }

  return (
    <div className="flex items-center justify-end gap-1" role="group" aria-label={label}>
      {visible.map((action) => {
        const Icon = action.icon
        const destructive = action.variant === "destructive"
        return (
          <Tooltip key={action.label}>
            <TooltipTrigger
              render={action.href ? <Link href={action.href} /> : <button type="button" />}
              onClick={action.onSelect}
              aria-label={action.label}
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                "text-muted-foreground",
                destructive &&
                  "text-destructive hover:bg-destructive/10 hover:text-destructive"
              )}
            >
              <Icon />
            </TooltipTrigger>
            <TooltipContent>{action.label}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}