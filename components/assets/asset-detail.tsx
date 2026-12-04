"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BoxesIcon,
  HardDriveIcon,
  HistoryIcon,
  Network,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react"
import { toast } from "sonner"

import { DeleteAssetDialog } from "@/components/assets/delete-asset-dialog"
import { ReturnAssetDialog } from "@/components/assignments/return-asset-dialog"
import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useCollection, useQuery } from "@/hooks/use-data"
import { useDepartments, useEmployees, useNetworkDeviceTypes } from "@/hooks/use-references"
import { getAssetById } from "@/services/asset.service"
import {
  getActiveAssignmentByAsset,
  getAssignmentsByAsset,
  returnAssignment,
} from "@/services/assetAssignment.service"
import { getNetworkDeviceByAsset } from "@/services/network.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { extractMacAddress, formatCurrency, formatDate } from "@/lib/format"
import {
  ASSET_CONDITION_TONES,
  ASSIGNMENT_STATUS_TONES,
  ASSET_STATUS_TONES,
  NETWORK_ACCESS_TONES,
  RECORD_STATUS_TONES,
} from "@/lib/status-tone"
import type { AssetReturnInput } from "@/types"

export function AssetDetail({ id }: { id: string }) {
  const router = useRouter()
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [returnOpen, setReturnOpen] = React.useState(false)
  const {
    data: asset,
    loading,
    error,
    refresh,
  } = useQuery(() => getAssetById(id), { storageKey: STORAGE_KEYS.assets })
  const { data: history, loading: historyLoading } = useCollection(
    () => getAssignmentsByAsset(id),
    { storageKey: STORAGE_KEYS.assetAssignments }
  )
  const { data: activeAssignment } = useQuery(() => getActiveAssignmentByAsset(id), {
    storageKey: STORAGE_KEYS.assetAssignments,
  })
  const { data: networkDevice } = useQuery(() => getNetworkDeviceByAsset(id), {
    storageKey: STORAGE_KEYS.networkDevices,
  })
  const employees = useEmployees()
  const departments = useDepartments()
  const deviceTypes = useNetworkDeviceTypes()

  if (loading) {
    return (
      <>
        <PageHeader title="Asset" />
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

  if (!asset) {
    return (
      <EmptyState
        icon={BoxesIcon}
        title="Asset not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/assets" />}>
            Back to Assets
          </Button>
        }
      />
    )
  }

  const record = asset
  const holder = activeAssignment
    ? employees.labelOf(activeAssignment.employeeId, "Not assigned")
    : "Not assigned"
  const macAddress = networkDevice?.macAddress || extractMacAddress(record.remarks)
  const assignedDepartmentId = activeAssignment
    ? employees.byId.get(activeAssignment.employeeId)?.departmentId
    : undefined

  async function handleReturn(input: AssetReturnInput) {
    if (!activeAssignment) {
      return
    }
    await returnAssignment(activeAssignment.id, input)
    toast.success("Asset returned successfully.")
    setReturnOpen(false)
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/assets" />}
        className="w-fit"
      >
        Back to Assets
      </Button>

      <PageHeader
        title={`${record.assetId} · ${record.brand} ${record.model}`.trim()}
        description={`${record.category} · serial ${record.serialNumber}`}
        actions={
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/assets/${record.id}/edit`} />}
            >
              <PencilIcon />
              Edit
            </Button>
            {activeAssignment ? (
              <Button onClick={() => setReturnOpen(true)}>
                <RotateCcwIcon />
                Return Asset
              </Button>
            ) : null}
            {record.status === "Available" ? (
              <Button nativeButton={false} render={<Link href={`/asset-assignments?asset=${record.id}`} />}>
                <HardDriveIcon />
                Assign
              </Button>
            ) : null}
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(true)}
              className="text-destructive hover:text-destructive"
              aria-label="Delete Asset"
              title="Delete Asset"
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
              <BoxesIcon className="size-9" />
            </span>
            <div className="flex flex-col items-center gap-2">
              <p className="font-heading text-lg font-semibold">
                {record.brand} {record.model}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <StatusBadge status={record.status} tone={ASSET_STATUS_TONES[record.status]} />
                <StatusBadge
                  status={record.condition}
                  tone={ASSET_CONDITION_TONES[record.condition]}
                />
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 border-t pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Assigned to</span>
                <span className="flex items-center gap-1.5 font-medium">
                  <UserRoundIcon className="size-3.5 text-muted-foreground" />
                  {holder}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Purchase value</span>
                <span className="font-medium tabular-nums">
                  {formatCurrency(record.purchasePrice ?? 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Asset Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                { label: "Asset ID", value: record.assetId },
                { label: "Asset Type", value: record.category },
                { label: "Brand", value: record.brand || "—" },
                { label: "Model", value: record.model || "—" },
                { label: "Serial Number", value: record.serialNumber || "—" },
                { label: "MAC Address", value: macAddress ?? "—" },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Purchase Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                { label: "Purchase Date", value: formatDate(record.purchaseDate) },
                {
                  label: "Purchase Price",
                  value:
                    record.purchasePrice !== undefined
                      ? formatCurrency(record.purchasePrice)
                      : "—",
                },
                { label: "Warranty Expiry", value: formatDate(record.warrantyExpiry) },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Condition &amp; Status</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                {
                  label: "Condition",
                  value: (
                    <StatusBadge
                      status={record.condition}
                      tone={ASSET_CONDITION_TONES[record.condition]}
                    />
                  ),
                },
                {
                  label: "Status",
                  value: (
                    <StatusBadge status={record.status} tone={ASSET_STATUS_TONES[record.status]} />
                  ),
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Network className="size-4 text-muted-foreground" />
            Network Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          {networkDevice ? (
            <div className="flex flex-col gap-4">
              <DetailList
                columns={3}
                items={[
                  {
                    label: "Device Type",
                    value: deviceTypes.labelOf(networkDevice.deviceTypeId, "—"),
                  },
                  { label: "MAC Address", value: networkDevice.macAddress || "Not set" },
                  { label: "IP Address", value: networkDevice.ipAddress ?? "—" },
                  { label: "Hostname", value: networkDevice.hostname ?? "—" },
                  { label: "Network / SSID", value: networkDevice.networkName ?? "—" },
                  {
                    label: "Network Access",
                    value: (
                      <StatusBadge
                        status={networkDevice.networkAccess}
                        tone={NETWORK_ACCESS_TONES[networkDevice.networkAccess]}
                      />
                    ),
                  },
                  {
                    label: "Status",
                    value: (
                      <StatusBadge
                        status={networkDevice.status}
                        tone={RECORD_STATUS_TONES[networkDevice.status]}
                      />
                    ),
                  },
                ]}
              />
              <Link
                href={`/network/${networkDevice.id}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                View network device
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-sm text-muted-foreground">
                No network device is registered for this asset.
              </p>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/network/new" />}
              >
                <Network />
                Register network device
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assignment Information</CardTitle>
        </CardHeader>
        <CardContent>
          {activeAssignment ? (
            <DetailList
              columns={3}
              items={[
                {
                  label: "Assigned Employee",
                  value: (
                    <Link
                      href={`/employees/${activeAssignment.employeeId}`}
                      className="hover:underline"
                    >
                      {employees.labelOf(activeAssignment.employeeId, "Deleted employee")}
                    </Link>
                  ),
                },
                {
                  label: "Employee Department",
                  value: departments.labelOf(assignedDepartmentId, "—"),
                },
                {
                  label: "Assignment Date",
                  value: formatDate(activeAssignment.assignedDate),
                },
              ]}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No active assignment.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Remarks</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{record.remarks ?? "—"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HistoryIcon className="size-4 text-muted-foreground" />
            Assignment History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <TableSkeleton rows={3} columns={6} />
          ) : history.length === 0 ? (
            <EmptyState
              icon={HardDriveIcon}
              title="Not assigned"
              description="Assignment history will appear here once this asset is handed to an employee."
              className="border-dashed"
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Held by</TableHead>
                  <TableHead>Assigned</TableHead>
                  <TableHead>Condition at issue</TableHead>
                  <TableHead>Returned</TableHead>
                  <TableHead>Return condition</TableHead>
                  <TableHead className="w-32">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell>
                      {employees.labelOf(assignment.employeeId, "Deleted employee")}
                    </TableCell>
                    <TableCell>{formatDate(assignment.assignedDate)}</TableCell>
                    <TableCell>{assignment.condition}</TableCell>
                    <TableCell>
                      {assignment.returnedDate ? formatDate(assignment.returnedDate) : "—"}
                    </TableCell>
                    <TableCell>{assignment.returnCondition ?? "—"}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={assignment.status}
                        tone={ASSIGNMENT_STATUS_TONES[assignment.status]}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ReturnAssetDialog
        assignment={activeAssignment}
        open={returnOpen}
        onOpenChange={setReturnOpen}
        onSubmit={handleReturn}
      />

      <DeleteAssetDialog
        asset={record}
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onDeleted={async () => {
          router.push("/assets")
        }}
      />
    </>
  )
}