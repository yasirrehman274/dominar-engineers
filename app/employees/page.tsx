"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { PlusIcon, UserCheckIcon, UserXIcon, UsersIcon } from "lucide-react"

import { EmployeeTable } from "@/components/employees/employee-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { Pagination } from "@/components/shared/pagination"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCollection } from "@/hooks/use-data"
import { useDepartments, useDesignations } from "@/hooks/use-references"
import { getEmployees } from "@/services/employee.service"
import { EMPLOYEE_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber, includesIgnoreCase } from "@/lib/format"
import type { EmployeeStatus } from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

export default function EmployeesPage() {
  return (
    <React.Suspense fallback={<PageHeader title="Employees" description="Loading…" />}>
      <EmployeesContent />
    </React.Suspense>
  )
}

function EmployeesContent() {
  const searchParams = useSearchParams()
  const {
    data: employees,
    loading,
    error,
    refresh,
  } = useCollection(getEmployees, { storageKey: STORAGE_KEYS.employees })
  const departments = useDepartments()
  const designations = useDesignations()

  const [search, setSearch] = React.useState(() => searchParams.get("search") ?? "")
  const [departmentId, setDepartmentId] = React.useState(
    () => searchParams.get("department") ?? "All"
  )
  const [status, setStatus] = React.useState<EmployeeStatus | "All">("All")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)

  const filtered = React.useMemo(() => {
    const term = search.trim()
    return employees.filter((employee) => {
      const matchesDepartment =
        departmentId === "All" || employee.departmentId === departmentId
      const matchesStatus = status === "All" || employee.status === status
      const matchesSearch =
        !term ||
        [
          employee.employeeId,
          employee.name,
          employee.contactNo ?? "",
          departments.byId.get(employee.departmentId)?.name ?? "",
          designations.byId.get(employee.designationId)?.name ?? "",
        ].some((field) => includesIgnoreCase(field, term))
      return matchesDepartment && matchesStatus && matchesSearch
    })
  }, [departmentId, departments.byId, designations.byId, employees, search, status])

  const summary = React.useMemo(() => {
    const active = employees.filter((employee) => employee.status === "Active").length
    return { total: employees.length, active, inactive: employees.length - active }
  }, [employees])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  )

  // Every grid change starts the list over at page one.
  function resetPage() {
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Employees"
        description="Directory with the 75 records imported from the company employee file."
        actions={
          <Button nativeButton={false} render={<Link href="/employees/new" />}>
            <PlusIcon />
            Add Employee
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Employees"
          value={loading ? "—" : formatNumber(summary.total)}
          description="Records in the directory"
          icon={UsersIcon}
          loading={loading}
        />
        <StatCard
          title="Active"
          value={loading ? "—" : formatNumber(summary.active)}
          description="Currently in service"
          icon={UserCheckIcon}
          loading={loading}
        />
        <StatCard
          title="Inactive"
          value={loading ? "—" : formatNumber(summary.inactive)}
          description="Kept on record, not in service"
          icon={UserXIcon}
          loading={loading}
        />
      </div>

      <ListToolbar
        summary={`${formatNumber(filtered.length)} of ${formatNumber(summary.total)} employees · ${formatNumber(summary.active)} active`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search EMP ID, name, department, designation or contact"
          className="sm:w-80"
        />
        <FilterSelect
          value={departmentId}
          onValueChange={(value) => {
            setDepartmentId(value)
            resetPage()
          }}
          ariaLabel="Filter by department"
          placeholder="All Departments"
          options={[{ label: "All Departments", value: "All" }, ...departments.options]}
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => {
            setStatus(value as EmployeeStatus | "All")
            resetPage()
          }}
          ariaLabel="Filter by status"
          placeholder="All Statuses"
          options={[
            { label: "All Statuses", value: "All" },
            ...EMPLOYEE_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={10} columns={7} />
            ) : pageItems.length === 0 ? (
              <EmptyState
                icon={UsersIcon}
                title="No employees found"
                description={
                  search || departmentId !== "All" || status !== "All"
                    ? "No employee matches the current search or filters."
                    : "Add your first employee to start building the directory."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/employees/new" />}>
                    <PlusIcon />
                    Add Employee
                  </Button>
                }
              />
            ) : (
              <>
                <EmployeeTable
                  employees={pageItems}
                  departmentById={departments.byId}
                  designationById={designations.byId}
                  startIndex={(safePage - 1) * pageSize}
                />
                <Pagination
                  total={filtered.length}
                  page={safePage}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={(next) => {
                    setPageSize(next)
                    setPage(1)
                  }}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}
    </>
  )
}