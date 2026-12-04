"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { NetworkIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuery } from "@/hooks/use-data"
import { useAssets, useDepartments, useEmployees, useNetworkDeviceTypes } from "@/hooks/use-references"
import { deleteNetworkDevice, getNetworkDeviceById } from "@/services/network.service"
import { STORAGE_KEYS } from "@/lib/constants"
import {
  DEVICE_OWNERSHIP_TONES,
  NETWORK_ACCESS_TONES,
  RECORD_STATUS_TONES,
} from "@/lib/status-tone"

export function NetworkDeviceDetail({ id }: { id: string }) {
  const router = useRouter()
  const {
    data: device,
    loading,
    error,
    refresh,
  } = useQuery(() => getNetworkDeviceById(id), { storageKey: STORAGE_KEYS.networkDevices })

  const deviceTypes = useNetworkDeviceTypes()
  const employees = useEmployees()
  const departments = useDepartments()
  const assets = useAssets()

  const [confirmDelete, setConfirmDelete] = React.useState(false)

  if (loading) {
    return (
      <>
        <PageHeader title="Network Device" />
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

  if (!device) {
    return (
      <EmptyState
        icon={NetworkIcon}
        title="Network device not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/network" />}>
            Back to Network
          </Button>
        }
      />
    )
  }

  const record = device
  const deviceType = deviceTypes.byId.get(record.deviceTypeId)
  const employee = record.employeeId ? employees.byId.get(record.employeeId) : undefined
  const asset = record.assetId ? assets.byId.get(record.assetId) : undefined

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/network" />}
        className="w-fit"
      >
        Back to Network
      </Button>

      <PageHeader
        title={device.deviceName}
        description={`${deviceType?.name ?? "Unknown type"} · ${device.ownership} device`}
        actions={
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/network/${device.id}/edit`} />}
            >
              <PencilIcon />
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(true)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2Icon />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center gap-4 text-center">
            <span className="flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <NetworkIcon className="size-9" />
            </span>
            <div className="flex flex-col items-center gap-2">
              <p className="font-heading text-lg font-semibold">{device.deviceName}</p>
              <div className="flex flex-wrap justify-center gap-2">
                <StatusBadge
                  status={device.ownership}
                  tone={DEVICE_OWNERSHIP_TONES[device.ownership]}
                />
                <StatusBadge status={device.status} tone={RECORD_STATUS_TONES[device.status]} />
                <StatusBadge
                  status={device.networkAccess}
                  tone={NETWORK_ACCESS_TONES[device.networkAccess]}
                />
              </div>
            </div>
            <div className="w-full border-t pt-4 text-left">
              <p className="text-xs tracking-wide text-muted-foreground uppercase">MAC Address</p>
              <p className="font-mono text-sm font-medium">
                {device.macAddress || "Not set"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Device Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                { label: "Device Name", value: device.deviceName },
                { label: "Device Type", value: deviceType?.name ?? "Unknown type" },
                { label: "Ownership", value: device.ownership },
                {
                  label: "Status",
                  value: (
                    <StatusBadge
                      status={device.status}
                      tone={RECORD_STATUS_TONES[device.status]}
                    />
                  ),
                },
                {
                  label: "Network Access",
                  value: (
                    <StatusBadge
                      status={device.networkAccess}
                      tone={NETWORK_ACCESS_TONES[device.networkAccess]}
                    />
                  ),
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Network Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                { label: "MAC Address", value: device.macAddress || "Not set" },
                { label: "IP Address", value: device.ipAddress ?? "—" },
                { label: "Hostname", value: device.hostname ?? "—" },
                { label: "Network Name / SSID", value: device.networkName ?? "—" },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Linked Records</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                {
                  label: "Employee",
                  value: employee ? (
                    <Link href={`/employees/${employee.id}`} className="hover:underline">
                      {employee.name}
                    </Link>
                  ) : (
                    "Unassigned"
                  ),
                },
                {
                  label: "Department",
                  value: employee
                    ? departments.labelOf(employee.departmentId, "—")
                    : "—",
                },
                {
                  label: "Company Asset",
                  value: asset ? (
                    <Link href={`/assets/${asset.id}`} className="hover:underline">
                      {asset.assetId}
                    </Link>
                  ) : (
                    "Not linked"
                  ),
                },
                {
                  label: "Asset Type",
                  value: asset?.category ?? "—",
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{device.notes ?? "—"}</p>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete network device?"
        description={
          device
            ? `"${device.deviceName}" will be removed from the network registry. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          await deleteNetworkDevice(device.id)
          toast.success(`Network device "${device.deviceName}" deleted.`)
          router.push("/network")
        }}
      />
    </>
  )
}