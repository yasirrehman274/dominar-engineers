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
import { CountList, ReportSection } from "@/components/reports/report-section"
import { ExportButton } from "@/components/reports/report-actions"
import { ReportTable, type ReportColumn } from "@/components/reports/report-table"
import { useQuery } from "@/hooks/use-data"
import { useDepartments, useDesignations } from "@/hooks/use-references"
import { getEmployeeReport, getEmployeeReportRows, type EmployeeReportRow } from "@/services/report.service"
import { EMPLOYEE_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import { EMPLOYEE_STATUS_TONES } from "@/lib/status-tone"
import type { EmployeeStatus } from "@/types"

const STORAGE = [STORAGE_KEYS.employees, STORAGE_KEYS.departments, STORAGE_KEYS.designations]

export function EmployeeReport() {
  const departments = useDepartments()
  const designations = useDesignations()

  const [search, setSearch] = React.useState("")
  const [departmentId, setDepartmentId] = React.useState("All")
  const [designationId, setDesignationId] = React.useState("All")
  const [status, setStatus] = React.useState("All")

  const summary = useQuery(getEmployeeReport, { storageKey: STORAGE })
  const rows = useQuery(
    () =>
      getEmployeeReportRows({
        search,
        departmentId,
        designationId,
        status: status as EmployeeStatus | "All",
      }),
    { storageKey: STORAGE, deps: [search, departmentId, designationId, status], initialData: [] }
  )

  const columns: ReportColumn<EmployeeReportRow>[] = [
    {
      header: "Employee",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/employees/${row.id}`} className="font-medium hover:underline">
            {row.name}
          </Link>
          <span className="font-mono text-xs text-muted-foreground">EMP-{row.employeeId}</span>
        </div>
      ),
    },
    { header: "Department", cell: (row) => row.departmentName },
    { header: "Designation", cell: (row) => row.designationName },
    { header: "Contact", cell: (row) => row.contactNo ?? "—" },
    {
      header: "Status",
      className: "w-28",
      cell: (row) => <StatusBadge status={row.status} tone={EMPLOYEE_STATUS_TONES[row.status]} />,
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
            title="Total Employees"
            icon={UsersIcon}
            value={formatNumber(summary.data.total)}
          />
          <StatCard
            title="Active"
            icon={UserRoundIcon}
            value={formatNumber(summary.data.active)}
          />
          <StatCard
            title="Inactive"
            icon={UserRoundIcon}
            value={formatNumber(summary.data.inactive)}
          />
          <StatCard
            title="Departments"
            icon={Building2Icon}
            value={formatNumber(summary.data.headcount.length)}
          />
        </section>
      )}

      {summary.data ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <ReportSection title="Headcount by Department" description="Sorted by size.">
            <CountList
              rows={summary.data.headcount.map((row) => ({
                label: `${row.name} (${row.code})`,
                count: row.count,
              }))}
              total={summary.data.total}
            />
          </ReportSection>
          <ReportSection title="Headcount by Designation">
            <CountList
              rows={summary.data.byDesignation.map((row) => ({
                label: row.designation,
                count: row.count,
              }))}
              total={summary.data.total}
            />
          </ReportSection>
        </section>
      ) : null}

      <ReportSection
        title="Employee Directory"
        description="Filter the directory and drill into any employee record."
        actions={
          <ExportButton
            filename="employees-report"
            rows={rows.data ?? []}
            columns={[
              { header: "EMP ID", value: (row) => row.employeeId },
              { header: "Name", value: (row) => row.name },
              { header: "Department", value: (row) => row.departmentName },
              { header: "Designation", value: (row) => row.designationName },
              { header: "Contact", value: (row) => row.contactNo ?? "" },
              { header: "Status", value: (row) => row.status },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar
            summary={`${formatNumber(rows.data?.length ?? 0)} of ${formatNumber(
              summary.data?.total ?? 0
            )} employees`}
          >
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search name, EMP ID or contact"
              className="sm:w-72"
            />
            <FilterSelect
              value={departmentId}
              onValueChange={setDepartmentId}
              ariaLabel="Filter by department"
              placeholder="All departments"
              options={[{ label: "All departments", value: "All" }, ...departments.options]}
            />
            <FilterSelect
              value={designationId}
              onValueChange={setDesignationId}
              ariaLabel="Filter by designation"
              placeholder="All designations"
              options={[{ label: "All designations", value: "All" }, ...designations.options]}
            />
            <FilterSelect
              value={status}
              onValueChange={setStatus}
              ariaLabel="Filter by status"
              options={withAllOption(EMPLOYEE_STATUSES, "All statuses")}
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
            resetKey={`${search}|${departmentId}|${designationId}|${status}`}
            emptyIcon={ClipboardListIcon}
            emptyTitle="No employees found"
            emptyDescription="Try changing the search or filters."
          />
        )}
      </ReportSection>
    </>
  )
}