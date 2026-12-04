"use client"

import * as React from "react"
import Link from "next/link"
import { PackageCheckIcon, PackageIcon, PackagePlusIcon, SendIcon } from "lucide-react"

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
  getParcelReport,
  getParcelReportRows,
  type ParcelReportRow,
} from "@/services/report.service"
import { PARCEL_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import {
  DEFAULT_DATE_RANGE,
  resolveDateRange,
  type DateRange,
  type DateRangePreset,
} from "@/lib/date-range"
import { formatDate, formatNumber } from "@/lib/format"
import { PARCEL_STATUS_TONES } from "@/lib/status-tone"
import type { Parcel } from "@/types"

const STORAGE = [STORAGE_KEYS.parcels, STORAGE_KEYS.employees, STORAGE_KEYS.departments]

export function ParcelReport() {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [preset, setPreset] = React.useState<DateRangePreset>("all")
  const [custom, setCustom] = React.useState<DateRange>(DEFAULT_DATE_RANGE)

  const range = resolveDateRange(preset, custom)

  const summary = useQuery(getParcelReport, { storageKey: STORAGE })
  const rows = useQuery(
    () => getParcelReportRows({ search, status: status as Parcel["status"] | "All", range }),
    {
      storageKey: STORAGE,
      deps: [search, status, preset, custom.from, custom.to],
      initialData: [],
    }
  )

  const columns: ReportColumn<ParcelReportRow>[] = [
    {
      header: "Parcel",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/reception/parcels/${row.id}`} className="font-mono text-xs font-medium hover:underline">
            {row.parcelId}
          </Link>
          <span className="text-xs text-muted-foreground">{row.trackingNumber}</span>
        </div>
      ),
    },
    { header: "Courier", cell: (row) => row.courier },
    { header: "Recipient", cell: (row) => row.recipientName },
    { header: "Department", cell: (row) => row.departmentName },
    { header: "Date", cell: (row) => formatDate(row.date) },
    {
      header: "Status",
      className: "w-28",
      cell: (row) => <StatusBadge status={row.status} tone={PARCEL_STATUS_TONES[row.status]} />,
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
              title="Total Parcels"
              icon={PackageIcon}
              value={formatNumber(summary.data.total)}
            />
            <StatCard
              title="Received"
              icon={PackagePlusIcon}
              value={formatNumber(summary.data.received)}
            />
            <StatCard
              title="Delivered"
              icon={PackageCheckIcon}
              value={formatNumber(summary.data.delivered)}
            />
            <StatCard
              title="Returned"
              icon={SendIcon}
              value={formatNumber(summary.data.returned)}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="Parcels by Status">
              <ul className="flex flex-col gap-2">
                {summary.data.byStatus.map((row) => (
                  <li
                    key={row.status}
                    className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                  >
                    <StatusBadge status={row.status} tone={PARCEL_STATUS_TONES[row.status]} />
                    <span className="text-sm font-medium tabular-nums">
                      {formatNumber(row.count)}
                    </span>
                  </li>
                ))}
              </ul>
            </ReportSection>
            <ReportSection title="Parcels Over Time" description="Parcels received per day.">
              <CountList
                rows={summary.data.trend.map((row) => ({ label: row.label, count: row.count }))}
                total={summary.data.total}
              />
            </ReportSection>
          </section>
        </>
      )}

      <ReportSection
        title="Parcel Register"
        description="Track every parcel and open it for full details."
        actions={
          <ExportButton
            filename="parcels-report"
            rows={rows.data ?? []}
            columns={[
              { header: "Parcel ID", value: (row) => row.parcelId },
              { header: "Courier", value: (row) => row.courier },
              { header: "Tracking", value: (row) => row.trackingNumber },
              { header: "Recipient", value: (row) => row.recipientName },
              { header: "Department", value: (row) => row.departmentName },
              { header: "Date", value: (row) => row.date },
              { header: "Status", value: (row) => row.status },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar summary={`${formatNumber(rows.data?.length ?? 0)} parcels`}>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search ID, courier, tracking or recipient"
              className="sm:w-72"
            />
            <FilterSelect
              value={status}
              onValueChange={setStatus}
              ariaLabel="Filter by status"
              options={withAllOption(PARCEL_STATUSES, "All statuses")}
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
            emptyIcon={PackageIcon}
            emptyTitle="No parcels found"
            emptyDescription="Try changing the search or filters."
          />
        )}
      </ReportSection>
    </>
  )
}