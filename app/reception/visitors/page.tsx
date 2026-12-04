"use client"

import * as React from "react"
import Link from "next/link"
import {
  CalendarClockIcon,
  LogInIcon,
  LogOutIcon,
  PlusIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react"
import { toast } from "sonner"

import { VisitorForm } from "@/components/visitors/visitor-form"
import { VisitorTable } from "@/components/visitors/visitor-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { DateFilter, ListToolbar } from "@/components/shared/list-toolbar"
import { Pagination } from "@/components/shared/pagination"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useCollection, useQuery } from "@/hooks/use-data"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import {
  checkInVisitor,
  checkOutVisitor,
  deleteVisitor,
  getVisitors,
  getVisitorStats,
  updateVisitor,
} from "@/services/visitor.service"
import { STORAGE_KEYS, VISITOR_STATUSES } from "@/lib/constants"
import { formatNumber, includesIgnoreCase } from "@/lib/format"
import type { Visitor, VisitorInput, VisitorStats } from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

const EMPTY_STATS: VisitorStats = { total: 0, expected: 0, inside: 0, left: 0, today: 0 }

export default function VisitorsPage() {
  const {
    data: visitors,
    loading,
    error,
    refresh,
  } = useCollection(getVisitors, { storageKey: STORAGE_KEYS.visitors })
  const { data: stats, loading: statsLoading } = useQuery(getVisitorStats, {
    storageKey: STORAGE_KEYS.visitors,
    initialData: EMPTY_STATS,
  })
  const employees = useEmployees()
  const departments = useDepartments()

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [departmentId, setDepartmentId] = React.useState("All")
  const [personToMeet, setPersonToMeet] = React.useState("All")
  const [date, setDate] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [editing, setEditing] = React.useState<Visitor | null>(null)
  const [deleting, setDeleting] = React.useState<Visitor | null>(null)

  const filtered = React.useMemo(
    () =>
      visitors.filter((visitor) => {
        const person = employees.byId.get(visitor.personToMeetEmployeeId)
        const matchesStatus = status === "All" || visitor.status === status
        const matchesDate = !date || (visitor.checkIn ?? "").startsWith(date)
        const matchesDepartment =
          departmentId === "All" || person?.departmentId === departmentId
        const matchesPerson =
          personToMeet === "All" || visitor.personToMeetEmployeeId === personToMeet
        const matchesSearch =
          !search.trim() ||
          [
            visitor.name,
            visitor.visitorId,
            visitor.cnic,
            visitor.phone,
            visitor.purpose,
            person?.name ?? "",
            person?.employeeId ?? "",
          ].some((field) => includesIgnoreCase(field, search.trim()))
        return (
          matchesStatus &&
          matchesDate &&
          matchesDepartment &&
          matchesPerson &&
          matchesSearch
        )
      }),
    [date, departmentId, employees.byId, personToMeet, search, status, visitors]
  )

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, pageSize, safePage]
  )

  function resetPage() {
    setPage(1)
  }

  async function handleCheckIn(visitor: Visitor) {
    await checkInVisitor(visitor.id)
    toast.success(`${visitor.name} checked in.`)
  }

  async function handleCheckOut(visitor: Visitor) {
    await checkOutVisitor(visitor.id)
    toast.success(`${visitor.name} checked out.`)
  }

  async function handleUpdate(input: VisitorInput) {
    if (!editing) return
    await updateVisitor(editing.id, input)
    toast.success("Visitor updated.")
    setEditing(null)
  }

  async function handleDelete() {
    if (!deleting) return
    await deleteVisitor(deleting.id)
    toast.success("Visitor record deleted.")
    setDeleting(null)
  }

  return (
    <>
      <PageHeader
        title="Visitors"
        description="Track everyone who walks through the reception desk."
        actions={
          <Button nativeButton={false} render={<Link href="/reception/visitors/new" />}>
            <PlusIcon />
            Add Visitor
          </Button>
        }
      />

      <section aria-label="Visitor totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Visitors"
          icon={UsersIcon}
          loading={statsLoading}
          value={formatNumber(stats.total)}
          description="All visitor records"
        />
        <StatCard
          title="Checked In"
          icon={LogInIcon}
          loading={statsLoading}
          value={formatNumber(stats.inside)}
          description="Currently on site"
        />
        <StatCard
          title="Checked Out"
          icon={LogOutIcon}
          loading={statsLoading}
          value={formatNumber(stats.left)}
          description="Have left the premises"
        />
        <StatCard
          title="Expected"
          icon={CalendarClockIcon}
          loading={statsLoading}
          value={formatNumber(stats.expected)}
          description="Due to arrive"
        />
        <StatCard
          title="Today's Visits"
          icon={UserRoundIcon}
          loading={statsLoading}
          value={formatNumber(stats.today)}
          description="Checked in today"
        />
      </section>

      <ListToolbar summary={`${formatNumber(filtered.length)} of ${formatNumber(visitors.length)} visitor records`}>
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search name, ID, CNIC, phone or purpose"
          className="sm:w-80"
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => {
            setStatus(value)
            resetPage()
          }}
          ariaLabel="Filter by status"
          options={[
            { label: "All statuses", value: "All" },
            ...VISITOR_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
        <FilterSelect
          value={departmentId}
          onValueChange={(value) => {
            setDepartmentId(value)
            resetPage()
          }}
          ariaLabel="Filter by department"
          placeholder="All departments"
          options={[
            { label: "All departments", value: "All" },
            ...departments.options,
          ]}
        />
        <FilterSelect
          value={personToMeet}
          onValueChange={(value) => {
            setPersonToMeet(value)
            resetPage()
          }}
          ariaLabel="Filter by person to meet"
          placeholder="All employees"
          options={[{ label: "All employees", value: "All" }, ...employees.options]}
        />
        <DateFilter
          value={date}
          onValueChange={(value) => {
            setDate(value)
            resetPage()
          }}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={10} columns={11} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={UserRoundIcon}
                title="No visitors found"
                description={
                  search ||
                  status !== "All" ||
                  departmentId !== "All" ||
                  personToMeet !== "All" ||
                  date
                    ? "Try changing your search or filters."
                    : "Log a visitor at reception to start the directory."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/reception/visitors/new" />}>
                    <PlusIcon />
                    Add Visitor
                  </Button>
                }
              />
            ) : (
              <>
                <VisitorTable
                  visitors={pageItems}
                  employeeById={employees.byId}
                  departmentById={departments.byId}
                  startIndex={(safePage - 1) * pageSize}
                  onEdit={setEditing}
                  onCheckIn={handleCheckIn}
                  onCheckOut={handleCheckOut}
                  onDelete={setDeleting}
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

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Edit visitor</SheetTitle>
            <SheetDescription>
              Record who is visiting and who they are here to see.
            </SheetDescription>
          </SheetHeader>
          <VisitorForm
            key={editing?.id ?? "none"}
            initial={editing ?? undefined}
            existingVisitorIds={visitors
              .filter((visitor) => visitor.id !== editing?.id)
              .map((visitor) => visitor.visitorId)}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "this visitor"}?`}
        description="Check the visitor out before deleting their record."
        onConfirm={handleDelete}
      />
    </>
  )
}