"use client"

import {
  BoxesIcon,
  Building2Icon,
  ClipboardListIcon,
  HardDriveIcon,
  PackageIcon,
  UserRoundCheckIcon,
  UsersIcon,
} from "lucide-react"

import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { StatCard } from "@/components/shared/stat-card"
import { useQuery } from "@/hooks/use-data"
import { getReportsOverview } from "@/services/report.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatCurrency, formatNumber } from "@/lib/format"

export function OverviewReport() {
  const { data, loading, error, refresh } = useQuery(getReportsOverview, {
    storageKey: [
      STORAGE_KEYS.employees,
      STORAGE_KEYS.departments,
      STORAGE_KEYS.designations,
      STORAGE_KEYS.assets,
      STORAGE_KEYS.assetAssignments,
      STORAGE_KEYS.visitors,
      STORAGE_KEYS.parcels,
    ],
  })

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }
  if (loading || !data) {
    return <ContentSkeleton className="h-72" />
  }

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Employees"
          icon={UsersIcon}
          value={formatNumber(data.employees.total)}
          description={`${formatNumber(data.employees.active)} active · ${formatNumber(data.employees.inactive)} inactive`}
        />
        <StatCard
          title="Departments"
          icon={Building2Icon}
          value={formatNumber(data.employees.departments)}
          description={`${formatNumber(data.employees.designations)} designations`}
        />
        <StatCard
          title="Assets"
          icon={BoxesIcon}
          value={formatNumber(data.assets.total)}
          description={`${formatNumber(data.assets.assigned)} assigned · ${formatNumber(data.assets.available)} available`}
        />
        <StatCard
          title="Asset Value"
          icon={ClipboardListIcon}
          value={formatCurrency(data.assets.totalValue)}
          description="Total recorded purchase value"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assignments"
          icon={HardDriveIcon}
          value={formatNumber(data.assignments.total)}
          description={`${formatNumber(data.assignments.active)} active · ${formatNumber(data.assignments.returned)} returned`}
        />
        <StatCard
          title="Visitors"
          icon={UserRoundCheckIcon}
          value={formatNumber(data.visitors.total)}
          description={`${formatNumber(data.visitors.today)} today · ${formatNumber(data.visitors.inside)} inside`}
        />
        <StatCard
          title="Parcels"
          icon={PackageIcon}
          value={formatNumber(data.parcels.total)}
          description={`${formatNumber(data.parcels.pending)} pending · ${formatNumber(data.parcels.delivered)} delivered`}
        />
        <StatCard
          title="Parcels Today"
          icon={PackageIcon}
          value={formatNumber(data.parcels.today)}
          description="Logged at reception today"
        />
      </section>
    </>
  )
}