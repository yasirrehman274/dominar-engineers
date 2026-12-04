"use client"

import { CalendarCheckIcon, PackageIcon, UserRoundCheckIcon, UserRoundXIcon } from "lucide-react"

import { StatCard } from "@/components/shared/stat-card"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { ProgressBar } from "@/components/shared/progress-bar"
import { StatusBadge } from "@/components/shared/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuery } from "@/hooks/use-data"
import { getReceptionOverview } from "@/services/dashboard.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import {
  PARCEL_STATUS_TONES,
  VISITOR_STATUS_TONES,
} from "@/lib/status-tone"

/** Four counters plus status breakdowns for the reception landing screen. */
export function ReceptionStats() {
  const { data, loading, error, refresh } = useQuery(getReceptionOverview, {
    storageKey: STORAGE_KEYS.parcels,
  })

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (loading || !data) {
    return <ContentSkeleton className="h-56" />
  }

  const visitorTotal = data.visitorBreakdown.reduce((sum, entry) => sum + entry.count, 0)
  const parcelTotal = data.parcelBreakdown.reduce((sum, entry) => sum + entry.count, 0)

  return (
    <>
      <section aria-label="Reception totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Visitors"
          icon={CalendarCheckIcon}
          value={formatNumber(data.todayVisitors)}
          description="Checked in today"
        />
        <StatCard
          title="Visitors Inside"
          icon={UserRoundCheckIcon}
          value={formatNumber(data.visitorsInside)}
          description="Currently on site"
        />
        <StatCard
          title="Today's Parcels"
          icon={PackageIcon}
          value={formatNumber(data.todayParcels)}
          description="Logged today"
        />
        <StatCard
          title="Pending Items"
          icon={UserRoundXIcon}
          value={formatNumber(data.pendingItems)}
          description="Awaiting collection"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Visitor Status</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {formatNumber(visitorTotal)}
              </span>
              <span className="text-xs text-muted-foreground">total visitor records</span>
            </div>
            <ul className="grid gap-2">
              {data.visitorBreakdown.map((entry) => (
                <li
                  key={entry.status}
                  className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                >
                  <StatusBadge
                    status={entry.status}
                    tone={VISITOR_STATUS_TONES[entry.status]}
                  />
                  <span className="text-sm font-medium tabular-nums">
                    {formatNumber(entry.count)}
                  </span>
                </li>
              ))}
            </ul>
            <ProgressBar
              value={data.visitorsInside}
              max={Math.max(visitorTotal, 1)}
              label="Visitors currently inside"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Parcel Status</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {formatNumber(parcelTotal)}
              </span>
              <span className="text-xs text-muted-foreground">total parcel records</span>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {data.parcelBreakdown.map((entry) => (
                <li
                  key={entry.status}
                  className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                >
                  <StatusBadge status={entry.status} tone={PARCEL_STATUS_TONES[entry.status]} />
                  <span className="text-sm font-medium tabular-nums">
                    {formatNumber(entry.count)}
                  </span>
                </li>
              ))}
            </ul>
            <ProgressBar
              value={data.pendingItems}
              max={Math.max(parcelTotal, 1)}
              label="Parcels still pending"
              barClassName="bg-warning"
            />
          </CardContent>
        </Card>
      </section>
    </>
  )
}