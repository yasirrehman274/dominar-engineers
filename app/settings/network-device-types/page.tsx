"use client"

import * as React from "react"
import Link from "next/link"
import { NetworkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { NetworkDeviceTypeTable } from "@/components/network-device-types/network-device-type-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useQuery } from "@/hooks/use-data"
import { RECORD_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import {
  activateNetworkDeviceType,
  deactivateNetworkDeviceType,
  getNetworkDeviceTypesWithCounts,
} from "@/services/networkDeviceType.service"
import type { NetworkDeviceTypeWithCount, RecordStatus } from "@/types"

export default function NetworkDeviceTypesPage() {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<RecordStatus | "All">("All")
  const [deactivateTarget, setDeactivateTarget] =
    React.useState<NetworkDeviceTypeWithCount | null>(null)

  const { data, loading, error, refresh } = useQuery(
    () => getNetworkDeviceTypesWithCounts({ search, status }),
    {
      storageKey: [STORAGE_KEYS.networkDeviceTypes, STORAGE_KEYS.networkDevices],
      deps: [search, status],
      initialData: [],
    }
  )

  const isFiltered = search.trim() !== "" || status !== "All"

  function handleToggleStatus(type: NetworkDeviceTypeWithCount) {
    if (type.status === "Active") {
      setDeactivateTarget(type)
      return
    }
    void activateNetworkDeviceType(type.id).then(async () => {
      toast.success(`"${type.name}" activated.`)
      await refresh()
    })
  }

  async function handleDeactivate() {
    if (!deactivateTarget) {
      return
    }
    await deactivateNetworkDeviceType(deactivateTarget.id)
    toast.success(`"${deactivateTarget.name}" deactivated.`)
    await refresh()
  }

  return (
    <>
      <PageHeader
        title="Network Device Types"
        description="Types offered when registering a network device. Deactivating hides a type from new devices while existing devices keep it."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/settings/network-device-types/new" />}
          >
            <PlusIcon />
            Add Device Type
          </Button>
        }
      />

      <ListToolbar
        summary={`${formatNumber(data.length)} device types`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
          }}
          placeholder="Search device types"
          className="sm:w-72"
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => setStatus(value as RecordStatus | "All")}
          ariaLabel="Filter by status"
          placeholder="All Statuses"
          options={[
            { label: "All Statuses", value: "All" },
            ...RECORD_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={8} columns={5} />
            ) : data.length === 0 ? (
              <EmptyState
                icon={NetworkIcon}
                title="No device types found"
                description={
                  isFiltered
                    ? "No device type matches the current search or filter."
                    : "Add a device type to start registering network devices."
                }
                action={
                  <Button
                    nativeButton={false}
                    render={<Link href="/settings/network-device-types/new" />}
                  >
                    <PlusIcon />
                    Add Device Type
                  </Button>
                }
              />
            ) : (
              <NetworkDeviceTypeTable
                deviceTypes={data}
                onToggleStatus={handleToggleStatus}
              />
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeactivateTarget(null)
          }
        }}
        title="Deactivate device type?"
        description="The type is hidden from new devices. Device types that are still in use are never deleted, so existing devices stay intact."
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
      />
    </>
  )
}