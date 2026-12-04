"use client"

import * as React from "react"
import Link from "next/link"
import { ClipboardListIcon, UserRoundIcon, UsersIcon } from "lucide-react"

import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { ReportSection } from "@/components/reports/report-section"
import { ExportButton } from "@/components/reports/report-actions"
import { ReportTable, type ReportColumn } from "@/components/reports/report-table"
import { useQuery } from "@/hooks/use-data"
import { useDepartments } from "@/hooks/use-references"
import {
  getDesignationReport,
  getDesignationReportRows,
  type DesignationReportRow,
} from "@/services/report.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"

const STORAGE = [STORAGE_KEYS.designations, STORAGE_KEYS.departments, STORAGE_KEYS.employees]

export function DesignationReport() {
  const departments = useDepartments()
  const [search, setSearch] = React.useState("")
  const [departmentId, setDepartmentId] = React.useState("All")

  const summary = useQuery(getDesignationReport, { storageKey: STORAGE })
  const rows = useQuery(
    () => getDesignationReportRows({ search, departmentId }),
    { storageKey: STORAGE, deps: [search, departmentId], initialData: [] }
  )

  const columns: ReportColumn<DesignationReportRow>[] = [
    {
      header: "Designation",
      cell: (row) => (
        <Link href={`/designations/${row.id}`} className="font-medium hover:underline">
          {row.name}
        </Link>
      ),
    },
    { header: "Department", cell: (row) => row.departmentName },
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
            title="Designations"
            icon={ClipboardListIcon}
            value={formatNumber(summary.data.totalDesignations)}
          />
          <StatCard
            title="Employees Covered"
            icon={UsersIcon}
            value={formatNumber(summary.data.totalEmployees)}
          />
          <StatCard
            title="Active"
            icon={UserRoundIcon}
            value={formatNumber(summary.data.activeEmployees)}
          />
          <StatCard
            title="Inactive"
            icon={UserRoundIcon}
            value={formatNumber(summary.data.inactiveEmployees)}
          />
        </section>
      )}

      <ReportSection
        title="Designations"
        description="Every job title with its employee totals."
        actions={
          <ExportButton
            filename="designations-report"
            rows={rows.data ?? []}
            columns={[
              { header: "Designation", value: (row) => row.name },
              { header: "Department", value: (row) => row.departmentName },
              { header: "Total Employees", value: (row) => row.total },
              { header: "Active", value: (row) => row.active },
              { header: "Inactive", value: (row) => row.inactive },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar summary={`${formatNumber(rows.data?.length ?? 0)} designations`}>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search designation or department"
              className="sm:w-72"
            />
            <FilterSelect
              value={departmentId}
              onValueChange={setDepartmentId}
              ariaLabel="Filter by department"
              placeholder="All departments"
              options={[{ label: "All departments", value: "All" }, ...departments.options]}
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
            resetKey={`${search}|${departmentId}`}
            emptyIcon={ClipboardListIcon}
            emptyTitle="No designations found"
            emptyDescription="Try changing the search or department filter."
          />
        )}
      </ReportSection>
    </>
  )
}