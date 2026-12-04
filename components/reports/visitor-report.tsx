"use client"

import * as React from "react"
import Link from "next/link"
import { DoorOpenIcon, LogInIcon, LogOutIcon, UserCheckIcon } from "lucide-react"

import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { ListToolbar, withAllOption } from "@/components/shared/list-toolbar"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { CountList, ReportSection } from "@/components/reports/report-section"
import { DateRangeFilter } from "@/components/reports/date-range-filter"
import { ExportButton } from "@/components/reports/report-actions"
import { ReportTable, type ReportColumn } from "@/components/reports/report-table"
import { useQuery } from "@/hooks/use-data"
import {
  getVisitorReport,
  getVisitorReportRows,
  type VisitorReportRow,
} from "@/services/report.service"
import { STORAGE_KEYS, VISITOR_STATUSES } from "@/lib/constants"
import {
  DEFAULT_DATE_RANGE,
  resolveDateRange,
  type DateRange,
  type DateRangePreset,
} from "@/lib/date-range"
import { formatDateTime, formatNumber } from "@/lib/format"
import { VISITOR_STATUS_TONES } from "@/lib/status-tone"
import type { Visitor } from "@/types"

const STORAGE = [STORAGE_KEYS.visitors, STORAGE_KEYS.employees]

export function VisitorReport() {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [preset, setPreset] = React.useState<DateRangePreset>("all")
  const [custom, setCustom] = React.useState<DateRange>(DEFAULT_DATE_RANGE)

  const range = resolveDateRange(preset, custom)

  const summary = useQuery(getVisitorReport, { storageKey: STORAGE })
  const rows = useQuery(
    () => getVisitorReportRows({ search, status: status as Visitor["status"] | "All", range }),
    {
      storageKey: STORAGE,
      deps: [search, status, preset, custom.from, custom.to],
      initialData: [],
    }
  )

  const columns: ReportColumn<VisitorReportRow>[] = [
    {
      header: "Visitor",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/reception/visitors/${row.id}`} className="font-medium hover:underline">
            {row.name}
          </Link>
          <span className="font-mono text-xs text-muted-foreground">{row.visitorId}</span>
        </div>
      ),
    },
    { header: "CNIC", cell: (row) => row.cnic },
    { header: "Phone", cell: (row) => row.phone },
    { header: "Person to Meet", cell: (row) => row.employeeName },
    { header: "Purpose", cell: (row) => row.purpose },
    {
      header: "Check In",
      cell: (row) => (row.checkIn ? formatDateTime(row.checkIn) : "—"),
    },
    {
      header: "Check Out",
      cell: (row) => (row.checkOut ? formatDateTime(row.checkOut) : "—"),
    },
    {
      header: "Status",
      className: "w-28",
      cell: (row) => <StatusBadge status={row.status} tone={VISITOR_STATUS_TONES[row.status]} />,
    },
  ]

  return (
    <>
      {summary.error ? (
        <ErrorState message={summary.error} onRetry={summary.refresh} />
      ) : summary.loading || !summary.data ? (
        <ContentSkeleton className="h-24" />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Visitors"
              icon={UserCheckIcon}
              value={formatNumber(summary.data.total)}
            />
            <StatCard
              title="Expected"
              icon={DoorOpenIcon}
              value={formatNumber(summary.data.expected)}
            />
            <StatCard
              title="Inside"
              icon={LogInIcon}
              value={formatNumber(summary.data.inside)}
            />
            <StatCard
              title="Left"
              icon={LogOutIcon}
              value={formatNumber(summary.data.left)}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="Visitors by Purpose">
              <CountList
                rows={summary.data.byPurpose.map((row) => ({
                  label: row.label,
                  count: row.count,
                }))}
                total={summary.data.total}
              />
            </ReportSection>
            <ReportSection title="Visits Over Time" description="Check-in trend by day.">
              <CountList
                rows={summary.data.trend.map((row) => ({
                  label: row.label,
                  count: row.count,
                }))}
                total={summary.data.total}
              />
            </ReportSection>
          </section>
        </>
      )}

      <ReportSection
        title="Visitor Log"
        description="Every visit with arrival, departure and host."
        actions={
          <ExportButton
            filename="visitors-report"
            rows={rows.data ?? []}
            columns={[
              { header: "Visitor ID", value: (row) => row.visitorId },
              { header: "Name", value: (row) => row.name },
              { header: "CNIC", value: (row) => row.cnic },
              { header: "Phone", value: (row) => row.phone },
              { header: "Person to Meet", value: (row) => row.employeeName },
              { header: "Purpose", value: (row) => row.purpose },
              { header: "Check In", value: (row) => (row.checkIn ? formatDateTime(row.checkIn) : "") },
              { header: "Check Out", value: (row) => (row.checkOut ? formatDateTime(row.checkOut) : "") },
              { header: "Status", value: (row) => row.status },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar summary={`${formatNumber(rows.data?.length ?? 0)} visitors`}>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search name, CNIC, phone or host"
              className="sm:w-72"
            />
            <FilterSelect
              value={status}
              onValueChange={setStatus}
              ariaLabel="Filter by status"
              options={withAllOption(VISITOR_STATUSES, "All statuses")}
            />
            <DateRangeFilter
              preset={preset}
              onPresetChange={setPreset}
              custom={custom}
              onCustomChange={setCustom}
            />
          </ListToolbar>
        </div>

        {rows.error ? (
          <ErrorState message={rows.error} onRetry={rows.refresh} />
        ) : rows.loading ? (
          <ContentSkeleton className="h-72" />
        ) : (
          <ReportTable
            rows={rows.data ?? []}
            columns={columns}
            rowKey={(row) => row.id}
            resetKey={`${search}|${status}|${preset}|${custom.from}|${custom.to}`}
            emptyIcon={UserCheckIcon}
            emptyTitle="No visitors found"
            emptyDescription="Try changing the search or filters."
          />
        )}
      </ReportSection>
    </>
  )
}