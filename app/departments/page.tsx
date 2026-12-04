"use client"

import * as React from "react"
import Link from "next/link"
import { Building2Icon, PlusIcon } from "lucide-react"

import { DepartmentTable } from "@/components/departments/department-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCollection, useQuery } from "@/hooks/use-data"
import { getDepartmentEmployeeCounts, getDepartments } from "@/services/department.service"
import { RECORD_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber, includesIgnoreCase } from "@/lib/format"
import type { RecordStatus } from "@/types"

export default function DepartmentsPage() {
  const {
    data: departments,
    loading,
    error,
    refresh,
  } = useCollection(getDepartments, { storageKey: STORAGE_KEYS.departments })
  const { data: counts, loading: countsLoading } = useQuery(getDepartmentEmployeeCounts, {
    storageKey: STORAGE_KEYS.employees,
    initialData: {},
  })

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<RecordStatus | "All">("All")

  const filtered = React.useMemo(() => {
    const term = search.trim()
    return departments.filter((department) => {
      const matchesStatus = status === "All" || department.status === status
      const matchesSearch =
        !term || [department.name, department.code].some((field) => includesIgnoreCase(field, term))
      return matchesStatus && matchesSearch
    })
  }, [departments, search, status])

  const summary = React.useMemo(
    () => ({
      departments: departments.length,
      employees: Object.values(counts).reduce((total, entry) => total + entry.total, 0),
    }),
    [counts, departments.length]
  )

  return (
    <>
      <PageHeader
        title="Departments"
        description="Organise the company into departments that own employees and designations."
        actions={
          <Button nativeButton={false} render={<Link href="/departments/new" />}>
            <PlusIcon />
            Add Department
          </Button>
        }
      />

      <ListToolbar
        summary={`${formatNumber(filtered.length)} of ${formatNumber(summary.departments)} departments · ${formatNumber(summary.employees)} employees`}
      >
        <SearchInput
          value={search}
          onValueChange={setSearch}
          placeholder="Search name or code"
          className="sm:w-72"
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => setStatus(value as RecordStatus | "All")}
          ariaLabel="Filter by status"
          placeholder="All statuses"
          options={[
            { label: "All statuses", value: "All" },
            ...RECORD_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent>
            {loading || countsLoading ? (
              <TableSkeleton rows={8} columns={8} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Building2Icon}
                title="No departments found"
                description={
                  search || status !== "All"
                    ? "Try a different search term or clear the filters."
                    : "Create your first department to start organising employees."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/departments/new" />}>
                    <PlusIcon />
                    Add Department
                  </Button>
                }
              />
            ) : (
              <DepartmentTable departments={filtered} counts={counts} startIndex={0} />
            )}
          </CardContent>
        </Card>
      )}
    </>
  )
}