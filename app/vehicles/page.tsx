"use client"

import * as React from "react"
import Link from "next/link"
import {
  CarIcon,
  CircleCheckIcon,
  GaugeIcon,
  KeyIcon,
  KeyRoundIcon,
  PlusIcon,
} from "lucide-react"
import { toast } from "sonner"

import { VehicleTable } from "@/components/vehicles/vehicle-table"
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
import { useQuery } from "@/hooks/use-data"
import { useEmployees } from "@/hooks/use-references"
import {
  deleteVehicle,
  filterVehicles,
  getVehicleKeyHandovers,
  getVehicleReadings,
  getVehicleStats,
  getVehicles,
} from "@/services/vehicle.service"
import { STORAGE_KEYS, VEHICLE_KEY_STATUSES } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import type {
  Vehicle,
  VehicleKeyHandover,
  VehicleKeyStatus,
  VehicleReading,
  VehicleStats,
} from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

const EMPTY_STATS: VehicleStats = {
  total: 0,
  available: 0,
  keysHeld: 0,
  keysIssued: 0,
  totalDistance: 0,
}

export default function VehiclesPage() {
  const employees = useEmployees()

  const { data: stats, loading: statsLoading } = useQuery(getVehicleStats, {
    storageKey: [
      STORAGE_KEYS.vehicles,
      STORAGE_KEYS.vehicleKeyHandovers,
      STORAGE_KEYS.vehicleReadings,
    ],
    initialData: EMPTY_STATS,
  })

  const { data: allVehicles } = useQuery(() => getVehicles(), {
    storageKey: STORAGE_KEYS.vehicles,
    initialData: [],
  })
  const { data: handovers } = useQuery(() => getVehicleKeyHandovers(), {
    storageKey: STORAGE_KEYS.vehicleKeyHandovers,
    initialData: [],
  })
  const { data: readings } = useQuery(() => getVehicleReadings(), {
    storageKey: STORAGE_KEYS.vehicleReadings,
    initialData: [],
  })

  const [search, setSearch] = React.useState("")
  const [name, setName] = React.useState("All")
  const [keyStatus, setKeyStatus] = React.useState<VehicleKeyStatus | "All">("All")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [pendingDelete, setPendingDelete] = React.useState<Vehicle | null>(null)

  const filters = React.useMemo(
    () => ({ search, name, keyStatus }),
    [search, name, keyStatus]
  )

  const {
    data: vehicles,
    loading,
    error,
    refresh,
  } = useQuery(() => filterVehicles(filters), {
    storageKey: [STORAGE_KEYS.vehicles, STORAGE_KEYS.vehicleKeyHandovers],
    deps: [filters],
    initialData: [],
  })

  const activeHandoverByVehicle = React.useMemo(() => {
    const map = new Map<string, VehicleKeyHandover>()
    for (const handover of handovers) {
      if (handover.status === "Active") {
        map.set(handover.vehicleId, handover)
      }
    }
    return map
  }, [handovers])

  const latestReadingByVehicle = React.useMemo(() => {
    const map = new Map<string, VehicleReading>()
    for (const reading of readings) {
      const existing = map.get(reading.vehicleId)
      if (!existing || reading.date > existing.date) {
        map.set(reading.vehicleId, reading)
      }
    }
    return map
  }, [readings])

  const nameOptions = React.useMemo(() => {
    const unique = Array.from(new Set(allVehicles.map((vehicle) => vehicle.name)))
    unique.sort((a, b) => a.localeCompare(b))
    return [{ label: "All Vehicles", value: "All" }, ...unique.map((value) => ({ label: value, value }))]
  }, [allVehicles])

  const totalPages = Math.max(1, Math.ceil(vehicles.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = React.useMemo(
    () => vehicles.slice((safePage - 1) * pageSize, safePage * pageSize),
    [vehicles, pageSize, safePage]
  )

  async function handleDelete() {
    if (!pendingDelete) {
      return
    }
    await deleteVehicle(pendingDelete.id)
    toast.success(`Vehicle "${pendingDelete.registrationNumber}" deleted.`)
    setPendingDelete(null)
    await refresh()
  }

  const isFiltered = search.trim() !== "" || name !== "All" || keyStatus !== "All"

  return (
    <>
      <PageHeader
        title="Vehicle Management"
        description="Register company vehicles, issue and return keys, and record daily meter readings."
        actions={
          <Button nativeButton={false} render={<Link href="/vehicles/new" />}>
            <PlusIcon />
            Add Vehicle
          </Button>
        }
      />

      <section aria-label="Vehicle totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Vehicles"
          value={formatNumber(stats.total)}
          description="Registered vehicles"
          icon={CarIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Available Vehicles"
          value={formatNumber(stats.available)}
          description="Key available"
          icon={CircleCheckIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Keys Currently Held"
          value={formatNumber(stats.keysHeld)}
          description="Active key handovers"
          icon={KeyRoundIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Keys Issued"
          value={formatNumber(stats.keysIssued)}
          description="Vehicles with key out"
          icon={KeyIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Total Daily Distance"
          value={`${formatNumber(stats.totalDistance)} km`}
          description="Across all recorded readings"
          icon={GaugeIcon}
          loading={statsLoading}
        />
      </section>

      <ListToolbar
        summary={`${formatNumber(vehicles.length)} of ${formatNumber(stats.total)} vehicles · ${formatNumber(stats.available)} available`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          placeholder="Search vehicle, registration, key"
          className="sm:w-72"
        />
        <FilterSelect
          value={name}
          onValueChange={(value) => {
            setName(value)
            setPage(1)
          }}
          ariaLabel="Filter by vehicle name"
          placeholder="All Vehicles"
          options={nameOptions}
        />
        <FilterSelect
          value={keyStatus}
          onValueChange={(value) => {
            setKeyStatus(value as VehicleKeyStatus | "All")
            setPage(1)
          }}
          ariaLabel="Filter by key status"
          placeholder="All Key Status"
          options={[
            { label: "All Key Status", value: "All" },
            ...VEHICLE_KEY_STATUSES.map((value) => ({ label: value, value })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={10} columns={9} />
            ) : pageItems.length === 0 ? (
              <EmptyState
                icon={CarIcon}
                title="No vehicles"
                description={
                  isFiltered
                    ? "No vehicle matches the current search or filters."
                    : "Add your first vehicle to start tracking keys and meter readings."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/vehicles/new" />}>
                    <PlusIcon />
                    Add Vehicle
                  </Button>
                }
              />
            ) : (
              <>
                <VehicleTable
                  vehicles={pageItems}
                  startIndex={(safePage - 1) * pageSize}
                  activeHandoverByVehicle={activeHandoverByVehicle}
                  latestReadingByVehicle={latestReadingByVehicle}
                  employeeById={employees.byId}
                  onDelete={setPendingDelete}
                />
                <Pagination
                  total={vehicles.length}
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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null)
          }
        }}
        title="Delete vehicle?"
        description={
          pendingDelete
            ? `"${pendingDelete.registrationNumber}" will be removed from the vehicle register along with its readings. Key history is kept. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </>
  )
}
