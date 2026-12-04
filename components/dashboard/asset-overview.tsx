"use client"

import Link from "next/link"
import { BoxesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/shared/status-badge"
import { getAssetOverview } from "@/services/dashboard.service"
import { useQuery } from "@/hooks/use-data"
import { ASSET_STATUS_TONES } from "@/lib/status-tone"
import { formatCurrency } from "@/lib/format"

const BAR_TONES: Record<string, string> = {
  Available: "bg-success",
  Assigned: "bg-info",
  Repair: "bg-warning",
  Retired: "bg-foreground/40",
}

export function AssetOverview() {
  const { data, loading, error } = useQuery(getAssetOverview)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asset Status</CardTitle>
        <CardDescription>How company assets are distributed right now.</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" render={<Link href="/assets" />}>
            View all
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {loading ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-2 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {data?.total ?? 0}
              </span>
              <span className="text-xs text-muted-foreground">
                assets · {formatCurrency(data?.totalValue ?? 0)} purchase value
              </span>
            </div>

            <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
              {data?.breakdown
                .filter((entry) => entry.count > 0)
                .map((entry) => (
                  <div
                    key={entry.status}
                    className={BAR_TONES[entry.status] ?? "bg-primary"}
                    style={{ width: `${(entry.count / Math.max(data.total, 1)) * 100}%` }}
                    title={`${entry.status}: ${entry.count}`}
                  />
                ))}
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
              {data?.breakdown.map((entry) => (
                <li
                  key={entry.status}
                  className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                >
                  <StatusBadge status={entry.status} tone={ASSET_STATUS_TONES[entry.status]} />
                  <span className="text-sm font-medium tabular-nums">{entry.count}</span>
                </li>
              ))}
            </ul>

            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <BoxesIcon className="size-3.5" />
              Track every handover from the assets screen.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
