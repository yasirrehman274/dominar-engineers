"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { BoxesIcon, HardDriveIcon, PackagePlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  AssignAssetForm,
  EditAssignmentForm,
} from "@/components/assignments/assignment-forms"
import { AssignmentTable } from "@/components/assignments/assignment-table"
import { ReturnAssetDialog } from "@/components/assignments/return-asset-dialog"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useCollection, useQuery } from "@/hooks/use-data"
import { useAssets, useDepartments, useEmployees } from "@/hooks/use-references"
import { getAssignableAssets } from "@/services/asset.service"
import {
  countAssignmentsByStatus,
  createAssignment,
  deleteAssignment,
  getAssetAssignments,
  returnAssignment,
  updateAssignment,
} from "@/services/assetAssignment.service"
import { ASSIGNMENT_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber, includesIgnoreCase } from "@/lib/format"
import type {
  AssetAssignment,
  AssetAssignmentInput,
  AssetCondition,
  AssetReturnInput,
} from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

export default function AssetAssignmentsPage() {
  return (
    <React.Suspense
      fallback={<PageHeader title="Asset Assignment" description="Loading…" />}
    >
      <AssetAssignmentsContent />
    </React.Suspense>
  )
}

function AssetAssignmentsContent() {
  const searchParams = useSearchParams()
  const {
    data: assignments,
    loading,
    error,
    refresh,
  } = useCollection(getAssetAssignments, { storageKey: STORAGE_KEYS.assetAssignments })
  const { data: statusCounts } = useQuery(countAssignmentsByStatus, {
    storageKey: STORAGE_KEYS.assetAssignments,
  })
  const { data: availableAssets } = useCollection(getAssignableAssets, {
    storageKey: STORAGE_KEYS.assets,
  })
  const assetReferences = useAssets()
  const employeeReferences = useEmployees()
  const departmentReferences = useDepartments()

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [employeeId, setEmployeeId] = React.useState("All")
  const [departmentId, setDepartmentId] = React.useState("All")
  const [returning, setReturning] = React.useState<AssetAssignment | null>(null)
  const [editing, setEditing] = React.useState<AssetAssignment | null>(null)
  const [deleting, setDeleting] = React.useState<AssetAssignment | null>(null)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)

  // Deep links from asset and employee pages prefill the assignment sheet.
  const [presetAssetId, setPresetAssetId] = React.useState(
    () => searchParams.get("asset") ?? ""
  )
  const [presetEmployeeId, setPresetEmployeeId] = React.useState(
    () => searchParams.get("employee") ?? ""
  )
  const [assigning, setAssigning] = React.useState(
    () => Boolean(searchParams.get("asset")) || Boolean(searchParams.get("employee"))
  )

  const filtered = React.useMemo(() => {
    const term = search.trim()
    return assignments.filter((assignment) => {
      const matchesStatus = status === "All" || assignment.status === status
      const matchesEmployee = employeeId === "All" || assignment.employeeId === employeeId
      const asset = assetReferences.byId.get(assignment.assetId)
      const employee = employeeReferences.byId.get(assignment.employeeId)
      const department = employee ? departmentReferences.byId.get(employee.departmentId) : undefined
      const matchesDepartment =
        departmentId === "All" || employee?.departmentId === departmentId
      const matchesSearch =
        !term ||
        [
          asset?.assetId ?? "",
          asset?.brand ?? "",
          asset?.model ?? "",
          asset?.serialNumber ?? "",
          employee?.name ?? "",
          employee?.employeeId ?? "",
          department?.name ?? "",
          assignment.assignedDate,
        ].some((field) => includesIgnoreCase(field, term))
      return (
        matchesStatus && matchesEmployee && matchesDepartment && matchesSearch
      )
    })
  }, [
    assignments,
    assetReferences.byId,
    employeeReferences.byId,
    departmentReferences.byId,
    search,
    status,
    employeeId,
    departmentId,
  ])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, pageSize, safePage]
  )

  function resetPage() {
    setPage(1)
  }

  const activeCount = React.useMemo(
    () => assignments.filter((assignment) => assignment.status === "Active").length,
    [assignments]
  )

  function closeSheets() {
    setAssigning(false)
    setReturning(null)
    setPresetAssetId("")
    setPresetEmployeeId("")
  }

  async function handleAssign(input: AssetAssignmentInput) {
    await createAssignment(input)
    toast.success("Asset assigned successfully.")
    closeSheets()
  }

  async function handleReturn(input: AssetReturnInput) {
    if (!returning) {
      return
    }
    await returnAssignment(returning.id, input)
    toast.success("Asset returned successfully.")
    setReturning(null)
  }

  async function handleEdit(input: {
    assignedDate: string
    condition: AssetCondition
    remarks: string
  }) {
    if (!editing) {
      return
    }
    await updateAssignment(editing.id, input)
    toast.success("Assignment updated.")
    setEditing(null)
  }

  async function handleDelete() {
    if (!deleting) {
      return
    }
    await deleteAssignment(deleting.id)
    toast.success("Assignment record deleted.")
    setDeleting(null)
  }

  return (
    <>
      <PageHeader
        title="Asset Assignment"
        description="Issue equipment to employees and record every return."
        actions={
          <Button onClick={() => setAssigning(true)}>
            <PackagePlusIcon />
            Assign Asset
          </Button>
        }
      />

      <section aria-label="Assignment totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Active Assignments"
          icon={HardDriveIcon}
          loading={loading}
          value={formatNumber(statusCounts?.Active ?? activeCount)}
          description="Assets currently issued"
        />
        <StatCard
          title="Returned"
          icon={HardDriveIcon}
          loading={loading}
          value={formatNumber(statusCounts?.Returned ?? 0)}
          description="Closed handovers on record"
        />
        <StatCard
          title="Available to Issue"
          icon={BoxesIcon}
          loading={loading}
          value={formatNumber(availableAssets.length)}
          description="Assets in the free pool"
        />
      </section>

      <ListToolbar
        summary={`${formatNumber(filtered.length)} of ${formatNumber(assignments.length)} assignment records`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search asset, employee, department or date"
          className="sm:w-72"
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => {
            setStatus(value)
            resetPage()
          }}
          ariaLabel="Filter by status"
          placeholder="All statuses"
          options={[
            { label: "All statuses", value: "All" },
            ...ASSIGNMENT_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
        <FilterSelect
          value={employeeId}
          onValueChange={(value) => {
            setEmployeeId(value)
            resetPage()
          }}
          ariaLabel="Filter by employee"
          placeholder="All employees"
          options={[
            { label: "All employees", value: "All" },
            ...employeeReferences.items.map((employee) => ({
              label: employee.name,
              value: employee.id,
            })),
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
            ...departmentReferences.items.map((department) => ({
              label: department.name,
              value: department.id,
            })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={10} columns={10} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={HardDriveIcon}
                title="No assignments found"
                description={
                  search ||
                  status !== "All" ||
                  employeeId !== "All" ||
                  departmentId !== "All"
                    ? "Try a different search term or clear the filters."
                    : "Assign an available asset to an employee to start tracking handovers."
                }
                action={
                  <Button onClick={() => setAssigning(true)}>
                    <PackagePlusIcon />
                    Assign Asset
                  </Button>
                }
              />
            ) : (
              <>
                <AssignmentTable
                  assignments={pageItems}
                  assetById={assetReferences.byId}
                  employeeById={employeeReferences.byId}
                  departmentById={departmentReferences.byId}
                  startIndex={(safePage - 1) * pageSize}
                  onEdit={setEditing}
                  onReturn={setReturning}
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

      <Sheet open={assigning} onOpenChange={(open) => !open && closeSheets()}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Assign asset</SheetTitle>
            <SheetDescription>
              Hand over an available asset and record the condition at issue.
            </SheetDescription>
          </SheetHeader>
          <AssignAssetForm
            key={`${presetAssetId}-${presetEmployeeId}`}
            asset={presetAssetId ? assetReferences.byId.get(presetAssetId) : undefined}
            defaultEmployeeId={presetEmployeeId}
            onSubmit={handleAssign}
            onCancel={closeSheets}
          />
        </SheetContent>
      </Sheet>

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Edit assignment</SheetTitle>
            <SheetDescription>
              {editing
                ? `${assetReferences.labelOf(editing.assetId)} held by ${employeeReferences.labelOf(editing.employeeId)}`
                : ""}
            </SheetDescription>
          </SheetHeader>
          {editing ? (
            <EditAssignmentForm
              key={editing.id}
              assignment={editing}
              onSubmit={handleEdit}
              onCancel={() => setEditing(null)}
            />
          ) : null}
        </SheetContent>
      </Sheet>

      <ReturnAssetDialog
        assignment={returning}
        open={returning !== null}
        onOpenChange={(open) => !open && setReturning(null)}
        onSubmit={handleReturn}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this assignment record?"
        description={
          deleting?.status === "Active"
            ? "This asset is still issued. Returning it first keeps the asset status correct."
            : "This removes the handover history for this asset."
        }
        confirmLabel="Delete record"
        onConfirm={handleDelete}
      />
    </>
  )
}