"use client"

import Link from "next/link"
import {
  BoxesIcon,
  HardDriveIcon,
  PackageCheckIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getRecentActivity } from "@/services/dashboard.service"
import { useCollection } from "@/hooks/use-data"
import { formatDateTime } from "@/lib/format"
import { cn } from "cn"
import type { ActivityKind } from "@/types"

const KIND_META: Record<ActivityKind, { icon: typeof UsersIcon; className: string }> = {
  employee: { icon: UsersIcon, className: "bg-info/12 text-info" },
  asset: { icon: BoxesIcon, className: "bg-muted text-muted-foreground" },
  assignment: { icon: HardDriveIcon, className: "bg-primary/10 text-primary" },
  visitor: { icon: UserRoundIcon, className: "bg-success/12 text-success" },
  parcel: { icon: PackageCheckIcon, className: "bg-warning/14 text-warning" },
}

export function RecentActivity() {
  const { data, loading, error } = useCollection(() => getRecentActivity(7))

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {loading ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-md" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
        ) : (
          <ol className="flex flex-col">
            {data.map((entry, index) => {
              const meta = KIND_META[entry.kind]
              const Icon = meta.icon
              return (
                <li key={entry.id}>
                  <Link
                    href={entry.href}
                    className={cn(
                      "flex items-start gap-3 rounded-lg px-1 py-2.5 transition-colors hover:bg-muted/60",
                      index > 0 && "border-t border-border/60"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md",
                        meta.className
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-foreground">
                        {entry.title}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {entry.description}
                      </span>
                      <span className="text-xs text-muted-foreground/80">
                        {formatDateTime(entry.timestamp)}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
