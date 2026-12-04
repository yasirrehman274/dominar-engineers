"use client"

import * as React from "react"
import Link from "next/link"
import { BadgeIcon, PlusIcon } from "lucide-react"

import { DesignationTable } from "@/components/designations/designation-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { Pagination } from "@/components/shared/pagination"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCollection, useQuery } from "@/hooks/use-data"
import { useDepartments } from "@/hooks/use-references"
import { getDesignationEmployeeCounts, getDesignations } from "@/services/designation.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatNumber, includesIgnoreCase } from "@/lib/format"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

export default function DesignationsPage() {
  const {
    data: designations,
    loading,
    error,
    refresh,
  } = useCollection(getDesignations, { storageKey: STORAGE_KEYS.designations })
  const { data: counts, loading: countsLoading } = useQuery(getDesignationEmployeeCounts, {
    storageKey: STORAGE_KEYS.employees,
    initialData: {},
  })
  const departments = useDepartments()

  const [search, setSearch] = React.useState("")
  const [departmentId, setDepartmentId] = React.useState("All")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)

  const filtered = React.useMemo(() => {
    const term = search.trim()
    return designations.filter((designation) => {
      const matchesDepartment =
        departmentId === "All" || designation.departmentId === departmentId
      const matchesSearch =
        !term ||
        [
          designation.name,
          departments.byId.get(designation.departmentId)?.name ?? "",
        ].some((field) => includesIgnoreCase(field, term))
      return matchesDepartment && matchesSearch
    })
  }, [departmentId, departments.byId, designations, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, pageSize, safePage]
  )

  function resetPage() {
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Designations"
        description="Job titles grouped by the department that owns them."
        actions={
          <Button nativeButton={false} render={<Link href="/designations/new" />}>
            <PlusIcon />
            Add Designation
          </Button>
        }
      />

      <ListToolbar
        summary={`${formatNumber(filtered.length)} of ${formatNumber(designations.length)} designation${designations.length === 1 ? "" : "s"}`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search designation or department"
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
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading || countsLoading ? (
              <TableSkeleton rows={10} columns={6} />
            ) : pageItems.length === 0 ? (
              <EmptyState
                icon={BadgeIcon}
                title="No designations found"
                description={
                  search || departmentId !== "All"
                    ? "No designation matches the current search or filters."
                    : "Add a designation so employees can be given a job title."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/designations/new" />}>
                    <PlusIcon />
                    Add Designation
                  </Button>
                }
              />
            ) : (
              <>
                <DesignationTable
                  designations={pageItems}
                  departmentById={departments.byId}
                  counts={counts}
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