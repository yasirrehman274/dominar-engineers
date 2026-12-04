"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CarIcon,
  GaugeIcon,
  HistoryIcon,
  KeyRoundIcon,
  PencilIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { IssueKeyDialog } from "@/components/vehicles/issue-key-dialog"
import { ReturnKeyDialog } from "@/components/vehicles/return-key-dialog"
import { VehicleReadingDialog } from "@/components/vehicles/vehicle-reading-dialog"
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
import { useDepartments, useEmployees } from "@/hooks/use-references"
import {
  createVehicleReading,
  deleteVehicle,
  getActiveKeyHandover,
  getKeyHandoversByVehicle,
  getVehicleById,
  getVehicleReadings,
  issueVehicleKey,
  returnVehicleKey,
} from "@/services/vehicle.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatDate, formatNumber } from "@/lib/format"
import {
  KEY_HANDOVER_STATUS_TONES,
  VEHICLE_KEY_STATUS_TONES,
} from "@/lib/status-tone"
import type {
  VehicleKeyHandoverInput,
  VehicleKeyReturnInput,
  VehicleKeyStatus,
  VehicleReadingInput,
} from "@/types"

export function VehicleDetail({ id }: { id: string }) {
  const router = useRouter()
  const [issueOpen, setIssueOpen] = React.useState(false)
  const [returnOpen, setReturnOpen] = React.useState(false)
  const [readingOpen, setReadingOpen] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)

  const {
    data: vehicle,
    loading,
    error,
    refresh,
  } = useQuery(() => getVehicleById(id), { storageKey: STORAGE_KEYS.vehicles })
  const { data: handovers, loading: handoversLoading } = useCollection(
    () => getKeyHandoversByVehicle(id),
    { storageKey: STORAGE_KEYS.vehicleKeyHandovers }
  )
  const { data: readings, loading: readingsLoading } = useCollection(
    () => getVehicleReadings(id),
    { storageKey: STORAGE_KEYS.vehicleReadings }
  )
  const { data: activeHandover } = useQuery(() => getActiveKeyHandover(id), {
    storageKey: STORAGE_KEYS.vehicleKeyHandovers,
  })

  const employees = useEmployees()
  const departments = useDepartments()

  if (loading) {
    return (
      <>
        <PageHeader title="Vehicle" />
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

  if (!vehicle) {
    return (
      <EmptyState
        icon={CarIcon}
        title="Vehicle not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/vehicles" />}>
            Back to Vehicles
          </Button>
        }
      />
    )
  }

  const record = vehicle
  const active = activeHandover ?? null
  const latestReading = readings[0] ?? null
  const totalDistance = readings.reduce((total, reading) => total + reading.distance, 0)
  const keyStatus: VehicleKeyStatus = active ? "Issued" : "Available"
  const holder = active ? employees.byId.get(active.employeeId) : undefined
  const holderDepartment = holder ? departments.byId.get(holder.departmentId) : undefined

  async function handleIssue(input: Omit<VehicleKeyHandoverInput, "vehicleId">) {
    await issueVehicleKey({ ...input, vehicleId: record.id })
    toast.success(`Key for ${record.registrationNumber} issued.`)
  }

  async function handleReturn(input: VehicleKeyReturnInput) {
    if (!active) {
      return
    }
    await returnVehicleKey(active.id, input)
    toast.success(`Key for ${record.registrationNumber} returned.`)
  }

  async function handleReading(input: Omit<VehicleReadingInput, "vehicleId">) {
    await createVehicleReading({ ...input, vehicleId: record.id })
    toast.success("Meter reading recorded.")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/vehicles" />}
        className="w-fit"
      >
        Back to Vehicles
      </Button>

      <PageHeader
        title={`${record.name} · ${record.registrationNumber}`}
        description={`${record.vehicleId} · key ${record.keyNumber}`}
        actions={
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/vehicles/${record.id}/edit`} />}
            >
              <PencilIcon />
              Edit
            </Button>
            {active ? (
              <Button onClick={() => setReturnOpen(true)}>
                <RotateCcwIcon />
                Return Key
              </Button>
            ) : (
              <Button onClick={() => setIssueOpen(true)}>
                <KeyRoundIcon />
                Issue Key
              </Button>
            )}
            <Button variant="outline" onClick={() => setReadingOpen(true)}>
              <GaugeIcon />
              Record Reading
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (active) {
                  toast.error("Return the key before deleting this vehicle.")
                  return
                }
                setConfirmDelete(true)
              }}
              className="text-destructive hover:text-destructive"
              aria-label="Delete Vehicle"
              title="Delete Vehicle"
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
              <CarIcon className="size-9" />
            </span>
            <div className="flex flex-col items-center gap-2">
              <p className="font-heading text-lg font-semibold">{record.name}</p>
              <p className="font-mono text-sm text-muted-foreground">
                {record.registrationNumber}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <StatusBadge
                  status={`Key ${keyStatus}`}
                  tone={VEHICLE_KEY_STATUS_TONES[keyStatus]}
                />
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 border-t pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Key No.</span>
                <span className="font-medium">{record.keyNumber}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Current holder</span>
                <span className="truncate font-medium">{holder?.name ?? "—"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Vehicle Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={2}
              items={[
                { label: "Vehicle ID", value: record.vehicleId },
                { label: "Vehicle Name", value: record.name },
                { label: "Registration No.", value: record.registrationNumber },
                { label: "Key No.", value: record.keyNumber },
                {
                  label: "Key Status",
                  value: (
                    <StatusBadge
                      status={keyStatus}
                      tone={VEHICLE_KEY_STATUS_TONES[keyStatus]}
                    />
                  ),
                },
                { label: "Key Handovers", value: formatNumber(handovers.length) },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GaugeIcon className="size-4 text-muted-foreground" />
              Odometer &amp; Distance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestReading ? (
              <DetailList
                columns={2}
                items={[
                  {
                    label: "Latest reading",
                    value: `${formatNumber(latestReading.currentReading)} km`,
                  },
                  { label: "Reading date", value: formatDate(latestReading.date) },
                  {
                    label: "Previous reading",
                    value: `${formatNumber(latestReading.previousReading)} km`,
                  },
                  {
                    label: "Last distance",
                    value: `${formatNumber(latestReading.distance)} km`,
                  },
                  {
                    label: "Total recorded distance",
                    value: `${formatNumber(totalDistance)} km`,
                  },
                  { label: "Readings recorded", value: formatNumber(readings.length) },
                ]}
              />
            ) : (
              <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-muted-foreground">
                  No meter readings have been recorded for this vehicle.
                </p>
                <Button variant="outline" size="sm" onClick={() => setReadingOpen(true)}>
                  <PlusIcon />
                  Record reading
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRoundIcon className="size-4 text-muted-foreground" />
              Key Assignment
            </CardTitle>
          </CardHeader>
          <CardContent>
            {active ? (
              <div className="flex flex-col gap-4">
                <DetailList
                  columns={2}
                  items={[
                    {
                      label: "Held by",
                      value: holder ? (
                        <Link href={`/employees/${holder.id}`} className="hover:underline">
                          {holder.name}
                        </Link>
                      ) : (
                        "Deleted employee"
                      ),
                    },
                    { label: "Employee ID", value: holder?.employeeId ?? "—" },
                    { label: "Department", value: holderDepartment?.name ?? "—" },
                    { label: "Given date", value: formatDate(active.givenDate) },
                    {
                      label: "Status",
                      value: (
                        <StatusBadge
                          status={active.status}
                          tone={KEY_HANDOVER_STATUS_TONES[active.status]}
                        />
                      ),
                    },
                  ]}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() => setReturnOpen(true)}
                >
                  <RotateCcwIcon />
                  Return key
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-muted-foreground">No active key assignment.</p>
                <Button size="sm" onClick={() => setIssueOpen(true)}>
                  <KeyRoundIcon />
                  Issue key
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HistoryIcon className="size-4 text-muted-foreground" />
            Key History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {handoversLoading ? (
            <TableSkeleton rows={3} columns={5} />
          ) : handovers.length === 0 ? (
            <EmptyState
              icon={KeyRoundIcon}
              title="No key handovers"
              description="Key handovers will appear here once this vehicle's key is issued."
              className="border-dashed"
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Given</TableHead>
                  <TableHead>Returned</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="w-32">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {handovers.map((handover) => {
                  const employee = employees.byId.get(handover.employeeId)
                  return (
                    <TableRow key={handover.id}>
                      <TableCell>
                        {employee ? (
                          <Link
                            href={`/employees/${employee.id}`}
                            className="font-medium hover:underline"
                          >
                            {employee.name}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">Deleted employee</span>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(handover.givenDate)}</TableCell>
                      <TableCell>
                        {handover.returnedDate ? formatDate(handover.returnedDate) : "—"}
                      </TableCell>
                      <TableCell className="max-w-48 truncate text-muted-foreground">
                        {handover.returnRemarks || handover.remarks || "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={handover.status}
                          tone={KEY_HANDOVER_STATUS_TONES[handover.status]}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <GaugeIcon className="size-4 text-muted-foreground" />
            Reading History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {readingsLoading ? (
            <TableSkeleton rows={3} columns={6} />
          ) : readings.length === 0 ? (
            <EmptyState
              icon={GaugeIcon}
              title="No readings"
              description="Daily odometer readings will appear here."
              className="border-dashed"
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Previous</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>Distance</TableHead>
                  <TableHead>Recorded By</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {readings.map((reading) => (
                  <TableRow key={reading.id}>
                    <TableCell>{formatDate(reading.date)}</TableCell>
                    <TableCell className="tabular-nums">
                      {formatNumber(reading.previousReading)} km
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatNumber(reading.currentReading)} km
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatNumber(reading.distance)} km
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {reading.recordedBy}
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-muted-foreground">
                      {reading.notes ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <IssueKeyDialog
        vehicle={record}
        open={issueOpen}
        onOpenChange={setIssueOpen}
        onSubmit={handleIssue}
      />
      <ReturnKeyDialog
        vehicle={record}
        handover={active}
        open={returnOpen}
        onOpenChange={setReturnOpen}
        onSubmit={handleReturn}
      />
      <VehicleReadingDialog
        vehicle={record}
        latestReading={latestReading}
        open={readingOpen}
        onOpenChange={setReadingOpen}
        onSubmit={handleReading}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete vehicle?"
        description={`"${record.registrationNumber}" will be removed from the vehicle register along with its readings. Key history is kept. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => {
          await deleteVehicle(record.id)
          toast.success(`Vehicle "${record.registrationNumber}" deleted.`)
          router.push("/vehicles")
        }}
      />
    </>
  )
}
