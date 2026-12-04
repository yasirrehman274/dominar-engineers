"use client"

import * as React from "react"
import Link from "next/link"
import { BadgeIcon, PencilIcon, UserCheckIcon, UserXIcon, UsersIcon } from "lucide-react"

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
import { getDesignationById, getDesignationEmployees } from "@/services/designation.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import { RECORD_STATUS_TONES } from "@/lib/status-tone"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

export function DesignationDetail({ id }: { id: string }) {
  const {
    data: designation,
    loading,
    error,
    refresh,
  } = useQuery(() => getDesignationById(id), {
    storageKey: STORAGE_KEYS.designations,
    enabled: Boolean(id),
  })
  const {
    data: employees,
    loading: employeesLoading,
    error: employeesError,
    refresh: refreshEmployees,
  } = useCollection(() => getDesignationEmployees(id), {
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
        <PageHeader title="Designation" />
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

  if (!designation) {
    return (
      <EmptyState
        icon={BadgeIcon}
        title="Designation not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/designations" />}>
            Back to Designations
          </Button>
        }
      />
    )
  }

  const department = departments.byId.get(designation.departmentId)

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/designations" />}
        className="w-fit"
      >
        Back to Designations
      </Button>

      <PageHeader
        title={designation.name}
        description={`${department?.name ?? "Unknown department"} · ${formatNumber(summary.total)} employee${summary.total === 1 ? "" : "s"}`}
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/designations/${designation.id}/edit`} />}
          >
            <PencilIcon />
            Edit Designation
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Designation Information</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailList
            columns={3}
            items={[
              { label: "Designation Name", value: designation.name },
              {
                label: "Department",
                value: department ? (
                  <span className="inline-flex items-center gap-1.5">
                    {department.name}
                    <span className="font-mono text-xs text-muted-foreground/70">
                      {department.code}
                    </span>
                  </span>
                ) : (
                  "Unknown department"
                ),
              },
              {
                label: "Status",
                value: (
                  <StatusBadge
                    status={designation.status}
                    tone={RECORD_STATUS_TONES[designation.status]}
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
          description="Holding this designation"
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
            Employees with this Designation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {employeesError ? (
            <ErrorState message={employeesError} onRetry={refreshEmployees} />
          ) : employeesLoading ? (
            <TableSkeleton rows={6} columns={8} />
          ) : employees.length === 0 ? (
            <EmptyState
              icon={UsersIcon}
              title="No employees with this designation"
              description="Employees given this job title will appear here."
              className="border-dashed"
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