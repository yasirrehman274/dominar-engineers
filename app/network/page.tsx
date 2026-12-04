"use client"

import * as React from "react"
import Link from "next/link"
import {
  Building2Icon,
  CircleCheckIcon,
  CircleOffIcon,
  LaptopIcon,
  NetworkIcon,
  PlusIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { toast } from "sonner"

import { NetworkDeviceTable } from "@/components/network/network-device-table"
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
import { useEmployees, useNetworkDeviceTypes } from "@/hooks/use-references"
import {
  deleteNetworkDevice,
  filterNetworkDevices,
  getNetworkStats,
} from "@/services/network.service"
import {
  DEVICE_OWNERSHIPS,
  NETWORK_ACCESS_VALUES,
  RECORD_STATUSES,
  STORAGE_KEYS,
} from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import type {
  DeviceOwnership,
  NetworkAccess,
  NetworkDevice,
  NetworkDeviceStats,
  RecordStatus,
} from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

const EMPTY_STATS: NetworkDeviceStats = {
  total: 0,
  authorized: 0,
  unauthorized: 0,
  company: 0,
  personal: 0,
  active: 0,
  inactive: 0,
}

export default function NetworkPage() {
  const deviceTypes = useNetworkDeviceTypes()
  const employees = useEmployees()

  const {
    data: stats,
    loading: statsLoading,
  } = useQuery(getNetworkStats, {
    storageKey: STORAGE_KEYS.networkDevices,
    initialData: EMPTY_STATS,
  })

  const [search, setSearch] = React.useState("")
  const [deviceTypeId, setDeviceTypeId] = React.useState("All")
  const [ownership, setOwnership] = React.useState<DeviceOwnership | "All">("All")
  const [employeeId, setEmployeeId] = React.useState("All")
  const [status, setStatus] = React.useState<RecordStatus | "All">("All")
  const [networkAccess, setNetworkAccess] = React.useState<NetworkAccess | "All">("All")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [pendingDelete, setPendingDelete] = React.useState<NetworkDevice | null>(null)

  const filters = React.useMemo(
    () => ({ search, deviceTypeId, ownership, employeeId, status, networkAccess }),
    [search, deviceTypeId, ownership, employeeId, status, networkAccess]
  )

  const {
    data: devices,
    loading,
    error,
    refresh,
  } = useQuery(() => filterNetworkDevices(filters), {
    storageKey: [
      STORAGE_KEYS.networkDevices,
      STORAGE_KEYS.networkDeviceTypes,
      STORAGE_KEYS.employees,
    ],
    deps: [filters],
    initialData: [],
  })

  const totalPages = Math.max(1, Math.ceil(devices.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = React.useMemo(
    () => devices.slice((safePage - 1) * pageSize, safePage * pageSize),
    [devices, pageSize, safePage]
  )

  function resetPage() {
    setPage(1)
  }

  async function handleDelete() {
    if (!pendingDelete) {
      return
    }
    await deleteNetworkDevice(pendingDelete.id)
    toast.success(`Network device "${pendingDelete.deviceName}" deleted.`)
    setPendingDelete(null)
    await refresh()
  }

  const isFiltered =
    search.trim() !== "" ||
    deviceTypeId !== "All" ||
    ownership !== "All" ||
    employeeId !== "All" ||
    status !== "All" ||
    networkAccess !== "All"

  return (
    <>
      <PageHeader
        title="Network"
        description="Registry of company and personal devices with their MAC address and network access."
        actions={
          <Button nativeButton={false} render={<Link href="/network/new" />}>
            <PlusIcon />
            Add Device
          </Button>
        }
      />

      <section aria-label="Network totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Devices"
          value={formatNumber(stats.total)}
          description="Registered devices"
          icon={NetworkIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Company"
          value={formatNumber(stats.company)}
          description="Company-owned"
          icon={Building2Icon}
          loading={statsLoading}
        />
        <StatCard
          title="Personal"
          value={formatNumber(stats.personal)}
          description="Employee-owned"
          icon={LaptopIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Authorized"
          value={formatNumber(stats.authorized)}
          description="Network access allowed"
          icon={ShieldCheckIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Active"
          value={formatNumber(stats.active)}
          description="Active registrations"
          icon={CircleCheckIcon}
          loading={statsLoading}
        />
        <StatCard
          title="Inactive"
          value={formatNumber(stats.inactive)}
          description="Deactivated records"
          icon={CircleOffIcon}
          loading={statsLoading}
        />
      </section>

      <ListToolbar
        summary={`${formatNumber(devices.length)} of ${formatNumber(stats.total)} devices · ${formatNumber(stats.personal)} personal`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search device, employee, MAC, IP"
          className="sm:w-72"
        />
        <FilterSelect
          value={deviceTypeId}
          onValueChange={(value) => {
            setDeviceTypeId(value)
            resetPage()
          }}
          ariaLabel="Filter by device type"
          placeholder="All Types"
          options={[
            { label: "All Types", value: "All" },
            ...deviceTypes.items.map((type) => ({ label: type.name, value: type.id })),
          ]}
        />
        <FilterSelect
          value={ownership}
          onValueChange={(value) => {
            setOwnership(value as DeviceOwnership | "All")
            resetPage()
          }}
          ariaLabel="Filter by ownership"
          placeholder="All Ownership"
          options={[
            { label: "All Ownership", value: "All" },
            ...DEVICE_OWNERSHIPS.map((value) => ({ label: value, value })),
          ]}
        />
        <FilterSelect
          value={employeeId}
          onValueChange={(value) => {
            setEmployeeId(value)
            resetPage()
          }}
          ariaLabel="Filter by employee"
          placeholder="All Employees"
          options={[
            { label: "All Employees", value: "All" },
            ...employees.items.map((employee) => ({ label: employee.name, value: employee.id })),
          ]}
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => {
            setStatus(value as RecordStatus | "All")
            resetPage()
          }}
          ariaLabel="Filter by status"
          placeholder="All Status"
          options={[
            { label: "All Status", value: "All" },
            ...RECORD_STATUSES.map((value) => ({ label: value, value })),
          ]}
        />
        <FilterSelect
          value={networkAccess}
          onValueChange={(value) => {
            setNetworkAccess(value as NetworkAccess | "All")
            resetPage()
          }}
          ariaLabel="Filter by network access"
          placeholder="All Access"
          options={[
            { label: "All Access", value: "All" },
            ...NETWORK_ACCESS_VALUES.map((value) => ({ label: value, value })),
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
            ) : pageItems.length === 0 ? (
              <EmptyState
                icon={NetworkIcon}
                title="No network devices"
                description={
                  isFiltered
                    ? "No device matches the current search or filters."
                    : "Register your first device to start tracking MAC addresses and network access."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/network/new" />}>
                    <PlusIcon />
                    Add Device
                  </Button>
                }
              />
            ) : (
              <>
                <NetworkDeviceTable
                  devices={pageItems}
                  startIndex={(safePage - 1) * pageSize}
                  deviceTypeById={deviceTypes.byId}
                  employeeById={employees.byId}
                  onDelete={setPendingDelete}
                />
                <Pagination
                  total={devices.length}
                  page={safePage}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={(next) => {
                    setPageSize(next)
                    resetPage()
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
        title="Delete network device?"
        description={
          pendingDelete
            ? `"${pendingDelete.deviceName}" will be removed from the network registry. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </>
  )
}