"use client"

import * as React from "react"
import { PackageIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { ParcelForm } from "@/components/parcels/parcel-form"
import { ParcelTable } from "@/components/parcels/parcel-table"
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
import { useCollection } from "@/hooks/use-data"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import {
  createParcel,
  deleteParcel,
  getParcels,
  getParcelsByStatus,
  updateParcel,
  updateParcelStatus,
} from "@/services/parcel.service"
import { PARCEL_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber, includesIgnoreCase } from "@/lib/format"
import type { Parcel, ParcelInput, ParcelStatus } from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

export default function ParcelsPage() {
  const {
    data: parcels,
    loading,
    error,
    refresh,
  } = useCollection(getParcels, { storageKey: STORAGE_KEYS.parcels })
  const { data: pendingParcels } = useCollection(() => getParcelsByStatus("Pending"), {
    storageKey: STORAGE_KEYS.parcels,
  })
  const { data: deliveredParcels } = useCollection(() => getParcelsByStatus("Delivered"), {
    storageKey: STORAGE_KEYS.parcels,
  })
  const employees = useEmployees()
  const departments = useDepartments()

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [departmentId, setDepartmentId] = React.useState("All")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [creating, setCreating] = React.useState(false)
  const [editing, setEditing] = React.useState<Parcel | null>(null)
  const [deleting, setDeleting] = React.useState<Parcel | null>(null)

  const filtered = React.useMemo(
    () =>
      parcels.filter((parcel) => {
        const matchesStatus = status === "All" || parcel.status === status
        const matchesDepartment =
          departmentId === "All" || parcel.departmentId === departmentId
        const matchesSearch =
          !search.trim() ||
          [
            parcel.parcelId,
            parcel.courier,
            parcel.trackingNumber,
            parcel.receivedFrom,
            parcel.remarks ?? "",
          ].some((field) => includesIgnoreCase(field, search.trim()))
        return matchesStatus && matchesDepartment && matchesSearch
      }),
    [departmentId, parcels, search, status]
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

  async function handleCreate(input: ParcelInput) {
    await createParcel(input)
    toast.success("Parcel logged.")
    setCreating(false)
  }

  async function handleUpdate(input: ParcelInput) {
    if (!editing) {
      return
    }
    await updateParcel(editing.id, input)
    toast.success(`Parcel "${input.parcelId}" updated.`)
    setEditing(null)
  }

  async function handleStatusChange(parcel: Parcel, next: ParcelStatus) {
    await updateParcelStatus(parcel.id, next)
    toast.success(`${parcel.parcelId} marked as ${next.toLowerCase()}.`)
  }

  async function handleDelete() {
    if (!deleting) {
      return
    }
    await deleteParcel(deleting.id)
    toast.success("Parcel record deleted.")
    setDeleting(null)
  }

  return (
    <>
      <PageHeader
        title="Parcels"
        description="Inbound and outbound packages received at the front desk."
        actions={
          <Button onClick={() => setCreating(true)}>
            <PlusIcon />
            Add Parcel
          </Button>
        }
      />

      <section aria-label="Parcel totals" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Pending"
          icon={PackageIcon}
          loading={loading}
          value={formatNumber(pendingParcels.length)}
          description="Waiting to be collected"
        />
        <StatCard
          title="Delivered"
          icon={PackageIcon}
          loading={loading}
          value={formatNumber(deliveredParcels.length)}
          description="Handed over to recipients"
        />
        <StatCard
          title="Total Records"
          icon={PackageIcon}
          loading={loading}
          value={formatNumber(parcels.length)}
          description="All parcel history"
        />
      </section>

      <ListToolbar summary={`${filtered.length} of ${parcels.length} parcel records`}>
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search tracking number, courier or sender"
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
            ...PARCEL_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
        <FilterSelect
          value={departmentId}
          onValueChange={(value) => {
            setDepartmentId(value)
            resetPage()
          }}
          ariaLabel="Filter by department"
          options={[
            { label: "All departments", value: "All" },
            ...departments.options,
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent>
            {loading ? (
              <TableSkeleton rows={8} columns={7} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={PackageIcon}
                title="No parcels found"
                description={
                  search || status !== "All" || departmentId !== "All"
                    ? "Try a different search term or clear the filters."
                    : "Log your first parcel to start tracking incoming packages."
                }
                action={
                  <Button onClick={() => setCreating(true)}>
                    <PlusIcon />
                    Add Parcel
                  </Button>
                }
              />
            ) : (
              <>
                <ParcelTable
                  parcels={pageItems}
                  employeeById={employees.byId}
                  departmentById={departments.byId}
                  startIndex={(safePage - 1) * pageSize}
                  onEdit={setEditing}
                  onStatusChange={handleStatusChange}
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

      <Sheet
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false)
            setEditing(null)
          }
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>{editing ? "Edit parcel" : "New parcel"}</SheetTitle>
            <SheetDescription>
              Record the courier, tracking number and intended recipient.
            </SheetDescription>
          </SheetHeader>
          <ParcelForm
            key={editing?.id ?? (creating ? "new" : "none")}
            initial={editing ?? undefined}
            existingParcelIds={parcels.map((parcel) => parcel.parcelId)}
            submitLabel={editing ? "Save changes" : "Log parcel"}
            onSubmit={editing ? handleUpdate : handleCreate}
            onCancel={() => {
              setCreating(false)
              setEditing(null)
            }}
          />
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.parcelId ?? "this parcel"}?`}
        description="This removes the tracking record permanently."
        onConfirm={handleDelete}
      />
    </>
  )
}