"use client"

import * as React from "react"
import Link from "next/link"
import { Building2Icon, PencilIcon, UserCheckIcon, UserXIcon, UsersIcon } from "lucide-react"

import { EmployeeTable } from "@/components/employees/employee-table"
import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCollection, useQuery } from "@/hooks/use-data"
import { useDepartments, useDesignations } from "@/hooks/use-references"
import { getDepartmentById, getDepartmentEmployees } from "@/services/department.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import { RECORD_STATUS_TONES } from "@/lib/status-tone"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

export function DepartmentDetail({ id }: { id: string }) {
  const {
    data: department,
    loading,
    error,
    refresh,
  } = useQuery(() => getDepartmentById(id), {
    storageKey: STORAGE_KEYS.departments,
    enabled: Boolean(id),
  })
  const {
    data: employees,
    loading: employeesLoading,
    error: employeesError,
    refresh: refreshEmployees,
  } = useCollection(() => getDepartmentEmployees(id), {
    storageKey: STORAGE_KEYS.employees,
    enabled: Boolean(id),
  })
  const departments = useDepartments()
  const designations = useDesignations()

  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)

  const summary = React.useMemo(() => {
    const active = employees.filter((employee) => employee.status === "Active").length
    return { total: employees.length, active, inactive: employees.length - active }
  }, [employees])

  const pageCount = Math.max(1, Math.ceil(employees.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => employees.slice((safePage - 1) * pageSize, safePage * pageSize),
    [employees, pageSize, safePage]
  )

  if (loading) {
    return (
      <>
        <PageHeader title="Department" />
        <Card>
          <CardContent>
            <TableSkeleton rows={4} columns={3} />
          </CardContent>
        </Card>
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!department) {
    return (
      <EmptyState
        icon={Building2Icon}
        title="Department not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/departments" />}>
            Back to Departments
          </Button>
        }
      />
    )
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/departments" />}
        className="w-fit"
      >
        Back to Departments
      </Button>

      <PageHeader
        title={department.name}
        description={`${department.code} · ${formatNumber(summary.total)} employee${summary.total === 1 ? "" : "s"}`}
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/departments/${department.id}/edit`} />}
          >
            <PencilIcon />
            Edit Department
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Department Information</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailList
            columns={3}
            items={[
              { label: "Department Name", value: department.name },
              {
                label: "Department Code",
                value: <span className="font-mono text-xs tracking-wide">{department.code}</span>,
              },
              {
                label: "Status",
                value: (
                  <StatusBadge
                    status={department.status}
                    tone={RECORD_STATUS_TONES[department.status]}
                  />
                ),
              },
            ]}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Employees"
          value={formatNumber(summary.total)}
          description="Assigned to this department"
          icon={UsersIcon}
          loading={employeesLoading}
        />
        <StatCard
          title="Active Employees"
          value={formatNumber(summary.active)}
          description="Currently in service"
          icon={UserCheckIcon}
          loading={employeesLoading}
        />
        <StatCard
          title="Inactive Employees"
          value={formatNumber(summary.inactive)}
          description="On record, not in service"
          icon={UserXIcon}
          loading={employeesLoading}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UsersIcon className="size-4 text-muted-foreground" />
            Employees in this Department
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {employeesError ? (
            <ErrorState message={employeesError} onRetry={refreshEmployees} />
          ) : employeesLoading ? (
            <TableSkeleton rows={6} columns={7} />
          ) : employees.length === 0 ? (
            <EmptyState
              icon={UsersIcon}
              title="No employees in this department"
              description="Employees assigned to this department will appear here."
              className="border-dashed"
            />
          ) : (
            <>
              <EmployeeTable
                employees={pageItems}
                departmentById={departments.byId}
                designationById={designations.byId}
                startIndex={(safePage - 1) * pageSize}
                showDepartment={false}
              />
              <Pagination
                total={employees.length}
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
    </>
  )
}