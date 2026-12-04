"use client"

import * as React from "react"
import Link from "next/link"
import { HardDriveIcon, PackageCheckIcon, RotateCcwIcon } from "lucide-react"

import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { CountList, ReportSection } from "@/components/reports/report-section"
import { DateRangeFilter } from "@/components/reports/date-range-filter"
import { ExportButton } from "@/components/reports/report-actions"
import { ReportTable, type ReportColumn } from "@/components/reports/report-table"
import { useQuery } from "@/hooks/use-data"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import {
  getAssignmentReport,
  getAssignmentReportRows,
  type AssignmentReportRow,
} from "@/services/report.service"
import { ASSIGNMENT_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import {
  DEFAULT_DATE_RANGE,
  resolveDateRange,
  type DateRange,
  type DateRangePreset,
} from "@/lib/date-range"
import { formatDate, formatMonth, formatNumber } from "@/lib/format"
import { ASSIGNMENT_STATUS_TONES } from "@/lib/status-tone"
import type { AssignmentStatus } from "@/types"

const STORAGE = [
  STORAGE_KEYS.assetAssignments,
  STORAGE_KEYS.assets,
  STORAGE_KEYS.employees,
  STORAGE_KEYS.departments,
]

export function AssignmentReport() {
  const employees = useEmployees()
  const departments = useDepartments()

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [employeeId, setEmployeeId] = React.useState("All")
  const [departmentId, setDepartmentId] = React.useState("All")
  const [preset, setPreset] = React.useState<DateRangePreset>("all")
  const [custom, setCustom] = React.useState<DateRange>(DEFAULT_DATE_RANGE)
  const range = resolveDateRange(preset, custom)

  const summary = useQuery(getAssignmentReport, { storageKey: STORAGE })
  const rows = useQuery(
    () =>
      getAssignmentReportRows({
        search,
        status: status as AssignmentStatus | "All",
        employeeId,
        departmentId,
        range,
      }),
    { storageKey: STORAGE, deps: [search, status, employeeId, departmentId, preset, custom.from, custom.to], initialData: [] }
  )

const columns: ReportColumn<AssignmentReportRow>[] = [
    {
      header: "Asset",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/assets/${row.assetId}`} className="font-mono text-xs font-medium hover:underline">
            {row.assetCode}
          </Link>
          <span className="text-xs text-muted-foreground">{row.assetName}</span>
        </div>
      ),
    },
    {
      header: "Employee",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/employees/${row.employeeId}`} className="font-medium hover:underline">
            {row.employeeName}
          </Link>
          <span className="text-xs text-muted-foreground">EMP-{row.employeeCode}</span>
        </div>
      ),
    },
    { header: "Department", cell: (row) => row.departmentName },
    { header: "Assigned", cell: (row) => formatDate(row.assignedDate) },
    {
      header: "Returned",
      cell: (row) => (row.returnedDate ? formatDate(row.returnedDate) : "—"),
    },
    {
      header: "Status",
      className: "w-28",
      cell: (row) => (
        <StatusBadge status={row.status} tone={ASSIGNMENT_STATUS_TONES[row.status]} />
      ),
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
          <section className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Assignments"
              icon={HardDriveIcon}
              value={formatNumber(summary.data.total)}
            />
            <StatCard
              title="Active"
              icon={PackageCheckIcon}
              value={formatNumber(summary.data.active)}
            />
            <StatCard
              title="Returned"
              icon={RotateCcwIcon}
              value={formatNumber(summary.data.returned)}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="Active Assignments by Department">
              <CountList rows={summary.data.byDepartment} total={summary.data.active} />
            </ReportSection>
            <ReportSection title="Active Assignments by Employee">
              <CountList
                rows={summary.data.byEmployee.map((row) => ({
                  label: `${row.name} (${row.employeeCode})`,
                  count: row.count,
                }))}
                total={summary.data.active}
              />
            </ReportSection>
          </section>

          <ReportSection title="Assignment Trend" description="Handovers recorded over six months.">
            <CountList
              rows={summary.data.trend.map((row) => ({
                label: formatMonth(row.month),
                count: row.count,
              }))}
              total={summary.data.total}
            />
          </ReportSection>
        </>
      )}

      <ReportSection
        title="Assignment History"
        description="Every handover, with drill-down to the asset and employee."
        actions={
          <ExportButton
            filename="assignments-report"
            rows={rows.data ?? []}
            columns={[
              { header: "Asset ID", value: (row) => row.assetCode },
              { header: "Asset", value: (row) => row.assetName },
              { header: "Employee", value: (row) => row.employeeName },
              { header: "EMP ID", value: (row) => row.employeeCode },
              { header: "Department", value: (row) => row.departmentName },
              { header: "Assigned Date", value: (row) => row.assignedDate },
              { header: "Returned Date", value: (row) => row.returnedDate ?? "" },
              { header: "Status", value: (row) => row.status },
              { header: "Condition", value: (row) => row.condition },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar summary={`${formatNumber(rows.data?.length ?? 0)} assignments`}>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search date or remarks"
              className="sm:w-64"
            />
            <FilterSelect
              value={status}
              onValueChange={setStatus}
              ariaLabel="Filter by status"
              options={[
                { label: "All statuses", value: "All" },
                ...ASSIGNMENT_STATUSES.map((value) => ({ label: value, value })),
              ]}
            />
            <FilterSelect
              value={employeeId}
              onValueChange={setEmployeeId}
              ariaLabel="Filter by employee"
              placeholder="All employees"
              options={[{ label: "All employees", value: "All" }, ...employees.options]}
            />
            <FilterSelect
              value={departmentId}
              onValueChange={setDepartmentId}
              ariaLabel="Filter by department"
              placeholder="All departments"
              options={[{ label: "All departments", value: "All" }, ...departments.options]}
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
            resetKey={`${search}|${status}|${employeeId}|${departmentId}|${preset}|${custom.from}|${custom.to}`}
            emptyIcon={HardDriveIcon}
            emptyTitle="No assignments found"
            emptyDescription="Try changing the search or filters."
          />
        )}
      </ReportSection>
    </>
  )
}