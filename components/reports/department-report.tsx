"use client"

import * as React from "react"
import Link from "next/link"
import { Building2Icon, ClipboardListIcon, UserRoundIcon, UsersIcon } from "lucide-react"

import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { ListToolbar, withAllOption } from "@/components/shared/list-toolbar"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { ReportSection } from "@/components/reports/report-section"
import { ExportButton } from "@/components/reports/report-actions"
import { ReportTable, type ReportColumn } from "@/components/reports/report-table"
import { useQuery } from "@/hooks/use-data"
import {
  getDepartmentReport,
  getDepartmentReportRows,
  type DepartmentReportRow,
} from "@/services/report.service"
import { RECORD_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import { RECORD_STATUS_TONES } from "@/lib/status-tone"
import type { RecordStatus } from "@/types"

const STORAGE = [STORAGE_KEYS.departments, STORAGE_KEYS.employees]

export function DepartmentReport() {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")

  const summary = useQuery(getDepartmentReport, { storageKey: STORAGE })
  const rows = useQuery(
    () => getDepartmentReportRows({ search, status: status as RecordStatus | "All" }),
    { storageKey: STORAGE, deps: [search, status], initialData: [] }
  )

  const columns: ReportColumn<DepartmentReportRow>[] = [
    {
      header: "Department",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/departments/${row.id}`} className="font-medium hover:underline">
            {row.name}
          </Link>
          <span className="font-mono text-xs text-muted-foreground">{row.code}</span>
        </div>
      ),
    },
    {
      header: "Employees",
      className: "w-28 text-right",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.total)}</span>,
    },
    {
      header: "Active",
      className: "w-24 text-right",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.active)}</span>,
    },
    {
      header: "Inactive",
      className: "w-24 text-right",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.inactive)}</span>,
    },
    {
      header: "Status",
      className: "w-28",
      cell: (row) => <StatusBadge status={row.status} tone={RECORD_STATUS_TONES[row.status]} />,
    },
  ]

  return (
    <>
      {summary.error ? (
        <ErrorState message={summary.error} onRetry={summary.refresh} />
      ) : summary.loading || !summary.data ? (
        <ContentSkeleton className="h-24" />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Departments"
            icon={Building2Icon}
            value={formatNumber(summary.data.totalDepartments)}
            description={`${formatNumber(summary.data.activeDepartments)} active`}
          />
          <StatCard
            title="Total Employees"
            icon={UsersIcon}
            value={formatNumber(summary.data.totalEmployees)}
          />
          <StatCard
            title="Active Employees"
            icon={UserRoundIcon}
            value={formatNumber(summary.data.activeEmployees)}
          />
          <StatCard
            title="Inactive Employees"
            icon={UserRoundIcon}
            value={formatNumber(summary.data.inactiveEmployees)}
          />
        </section>
      )}

      <ReportSection
        title="Department Headcount"
        description="Employee totals per department, split by status."
        actions={
          <ExportButton
            filename="departments-report"
            rows={rows.data ?? []}
            columns={[
              { header: "Department", value: (row) => row.name },
              { header: "Code", value: (row) => row.code },
              { header: "Total Employees", value: (row) => row.total },
              { header: "Active", value: (row) => row.active },
              { header: "Inactive", value: (row) => row.inactive },
              { header: "Status", value: (row) => row.status },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar summary={`${formatNumber(rows.data?.length ?? 0)} departments`}>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search department or code"
              className="sm:w-72"
            />
            <FilterSelect
              value={status}
              onValueChange={setStatus}
              ariaLabel="Filter by status"
              options={withAllOption(RECORD_STATUSES, "All statuses")}
            />
          </ListToolbar>
        </div>

        {rows.error ? (
          <ErrorState message={rows.error} onRetry={rows.refresh} />
        ) : rows.loading ? (
          <ContentSkeleton className="h-72" />
        ) : (
          <ReportTable
            rows={(rows.data ?? []) as DepartmentReportRow[]}
            columns={columns}
            rowKey={(row) => row.id}
            resetKey={`${search}|${status}`}
            emptyIcon={ClipboardListIcon}
            emptyTitle="No departments found"
            emptyDescription="Try changing the search or status filter."
          />
        )}
      </ReportSection>
    </>
  )
}