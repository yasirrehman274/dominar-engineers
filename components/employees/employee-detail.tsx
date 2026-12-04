"use client"

import Link from "next/link"
import { BoxesIcon, HistoryIcon, KeyRoundIcon, Network, PencilIcon } from "lucide-react"

import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useCollection, useQuery } from "@/hooks/use-data"
import { useAssets, useDepartments, useDesignations, useNetworkDeviceTypes } from "@/hooks/use-references"
import { getEmployeeById } from "@/services/employee.service"
import { getAssignmentsByEmployee } from "@/services/assetAssignment.service"
import { getNetworkDevicesByEmployee } from "@/services/network.service"
import { getKeyHandoversByEmployee, getVehicles } from "@/services/vehicle.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatDate, initialsOf, isSameIsoDay, todayIso, yearsSince } from "@/lib/format"
import {
  ASSIGNMENT_STATUS_TONES,
  DEVICE_OWNERSHIP_TONES,
  EMPLOYEE_STATUS_TONES,
  KEY_HANDOVER_STATUS_TONES,
  NETWORK_ACCESS_TONES,
} from "@/lib/status-tone"
import type { Employee } from "@/types"

function employeeInformation(employee: Employee, departmentName: string, designationName: string) {
  const items = [
    { label: "EMP ID", value: employee.employeeId },
    { label: "Name", value: employee.name },
    { label: "Department", value: departmentName },
    { label: "Designation", value: designationName },
    { label: "Contact No.", value: employee.contactNo ?? "Not provided" },
    { label: "Status", value: employee.status },
  ]

  const joinedDate = employee.joiningDate
  if (joinedDate) {
    const tenure = yearsSince(joinedDate)
    items.push({
      label: "Joining date",
      value: `${formatDate(joinedDate)} · ${tenure} year${tenure === 1 ? "" : "s"} in service`,
    })
  }
  if (employee.email) {
    items.push({ label: "Email", value: employee.email })
  }
  if (employee.cnic) {
    items.push({ label: "CNIC", value: employee.cnic })
  }
  if (employee.address) {
    items.push({ label: "Address", value: employee.address })
  }
  if (employee.remarks) {
    items.push({ label: "Remarks", value: employee.remarks })
  }

  return items
}

export function EmployeeDetail({ id }: { id: string }) {
  const {
    data: employee,
    loading,
    error,
    refresh,
  } = useQuery(() => getEmployeeById(id), { storageKey: STORAGE_KEYS.employees })
  const {
    data: assignments,
    loading: assignmentsLoading,
  } = useCollection(() => getAssignmentsByEmployee(id), {
    storageKey: STORAGE_KEYS.assetAssignments,
  })
  const {
    data: networkDevices,
    loading: networkLoading,
  } = useCollection(() => getNetworkDevicesByEmployee(id), {
    storageKey: STORAGE_KEYS.networkDevices,
  })
  const {
    data: keyHandovers,
    loading: keysLoading,
  } = useCollection(() => getKeyHandoversByEmployee(id), {
    storageKey: STORAGE_KEYS.vehicleKeyHandovers,
  })
  const { data: vehicleList } = useQuery(() => getVehicles(), {
    storageKey: STORAGE_KEYS.vehicles,
    initialData: [],
  })
  const departments = useDepartments()
  const designations = useDesignations()
  const assets = useAssets()
  const deviceTypes = useNetworkDeviceTypes()

  const assetById = assets.byId
  const vehicleById = new Map(vehicleList.map((vehicle) => [vehicle.id, vehicle]))
  const companyDeviceCount = networkDevices.filter((device) => device.ownership === "Company").length
  const personalDeviceCount = networkDevices.length - companyDeviceCount

  const loadingEmployee = loading || departments.loading || designations.loading

  if (loadingEmployee) {
    return (
      <>
        <PageHeader title="Employee" />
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

  if (!employee) {
    return (
      <EmptyState
        icon={BoxesIcon}
        title="Employee not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/employees" />}>
            Back to Employees
          </Button>
        }
      />
    )
  }

  const department = departments.byId.get(employee.departmentId)
  const designation = designations.byId.get(employee.designationId)
  const activeAssignments = assignments.filter(
    (assignment) => assignment.status === "Active"
  )
  const joinedRecently = Boolean(
    employee.joiningDate &&
      (isSameIsoDay(employee.joiningDate, todayIso()) || yearsSince(employee.joiningDate) < 1)
  )

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/employees" />}
        className="w-fit"
      >
        Back to Employees
      </Button>

      <PageHeader
        title={employee.name}
        description={`${designation?.name ?? "Unknown designation"} · ${department?.name ?? "Unknown department"}`}
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/employees/${employee.id}/edit`} />}
          >
            <PencilIcon />
            Edit Employee
          </Button>
        }
      />

      <div className="grid gap-4">
        <Card>
          <CardContent className="flex items-center gap-5">
            <Avatar className="size-16 shrink-0">
              <AvatarFallback className="text-lg">{initialsOf(employee.name)}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="font-heading text-lg font-semibold">{employee.name}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">
                  {employee.employeeId}
                </span>
                <StatusBadge
                  status={employee.status}
                  tone={EMPLOYEE_STATUS_TONES[employee.status]}
                />
                {joinedRecently ? (
                  <span className="text-xs text-muted-foreground">Recently joined</span>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Employee Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={3}
              items={employeeInformation(
                employee,
                department?.name ?? "Unknown department",
                designation?.name ?? "Unknown designation"
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BoxesIcon className="size-4 text-muted-foreground" />
              Assigned Assets
            </CardTitle>
          </CardHeader>
          <CardContent>
            {assignmentsLoading ? (
              <TableSkeleton rows={3} columns={4} />
            ) : activeAssignments.length === 0 ? (
              <EmptyState
                icon={BoxesIcon}
                title="No active assets"
                description="No assets are currently assigned to this employee."
                className="border-dashed"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Returned</TableHead>
                    <TableHead className="w-32">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeAssignments.map((assignment) => {
                    const asset = assetById.get(assignment.assetId)
                    return (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          {asset ? (
                            <Link
                              href={`/assets/${asset.id}`}
                              className="font-medium hover:underline"
                            >
                              {asset.assetId}
                            </Link>
                          ) : (
                            "—"
                          )}
                          <span className="block text-xs text-muted-foreground">
                            {asset ? `${asset.brand} ${asset.model}` : "Deleted asset"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {asset?.category ?? "—"}
                        </TableCell>
                        <TableCell>{formatDate(assignment.assignedDate)}</TableCell>
                        <TableCell>
                          {assignment.returnedDate ? formatDate(assignment.returnedDate) : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={assignment.status}
                            tone={ASSIGNMENT_STATUS_TONES[assignment.status]}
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
              <HistoryIcon className="size-4 text-muted-foreground" />
              Assignment History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {assignmentsLoading ? (
              <TableSkeleton rows={3} columns={5} />
            ) : assignments.length === 0 ? (
              <EmptyState
                icon={HistoryIcon}
                title="No assignment history"
                description="Past and current assignments will appear here."
                className="border-dashed"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Returned</TableHead>
                    <TableHead>Return condition</TableHead>
                    <TableHead className="w-32">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment) => {
                    const asset = assetById.get(assignment.assetId)
                    return (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          {asset ? (
                            <Link
                              href={`/assets/${asset.id}`}
                              className="font-medium hover:underline"
                            >
                              {asset.assetId}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">Deleted asset</span>
                          )}
                          <span className="block text-xs text-muted-foreground">
                            {asset ? `${asset.brand} ${asset.model}` : "—"}
                          </span>
                        </TableCell>
                        <TableCell>{formatDate(assignment.assignedDate)}</TableCell>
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
              <Network className="size-4 text-muted-foreground" />
              Network Devices
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {networkLoading ? (
              <TableSkeleton rows={3} columns={5} />
            ) : networkDevices.length === 0 ? (
              <EmptyState
                icon={Network}
                title="No network devices"
                description="No devices are registered against this employee."
                className="border-dashed"
              />
            ) : (
              <>
                <p className="text-xs text-muted-foreground">
                  {networkDevices.length} registered · {companyDeviceCount} company ·{" "}
                  {personalDeviceCount} personal
                </p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Device</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="w-28">Ownership</TableHead>
                      <TableHead className="w-40">MAC Address</TableHead>
                      <TableHead className="w-32">IP Address</TableHead>
                      <TableHead className="w-28">Access</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {networkDevices.map((device) => (
                      <TableRow key={device.id}>
                        <TableCell>
                          <Link
                            href={`/network/${device.id}`}
                            className="font-medium hover:underline"
                          >
                            {device.deviceName}
                          </Link>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {deviceTypes.labelOf(device.deviceTypeId, "—")}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={device.ownership}
                            tone={DEVICE_OWNERSHIP_TONES[device.ownership]}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {device.macAddress || "—"}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {device.ipAddress ?? "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={device.networkAccess}
                            tone={NETWORK_ACCESS_TONES[device.networkAccess]}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRoundIcon className="size-4 text-muted-foreground" />
              Vehicle Key History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {keysLoading ? (
              <TableSkeleton rows={3} columns={5} />
            ) : keyHandovers.length === 0 ? (
              <EmptyState
                icon={KeyRoundIcon}
                title="No vehicle keys"
                description="Vehicle key handovers will appear here once this employee receives a key."
                className="border-dashed"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Registration</TableHead>
                    <TableHead>Given</TableHead>
                    <TableHead>Returned</TableHead>
                    <TableHead className="w-32">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keyHandovers.map((handover) => {
                    const vehicle = vehicleById.get(handover.vehicleId)
                    return (
                      <TableRow key={handover.id}>
                        <TableCell>
                          {vehicle ? (
                            <Link
                              href={`/vehicles/${vehicle.id}`}
                              className="font-medium hover:underline"
                            >
                              {vehicle.name}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">Deleted vehicle</span>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {vehicle?.registrationNumber ?? "—"}
                        </TableCell>
                        <TableCell>{formatDate(handover.givenDate)}</TableCell>
                        <TableCell>
                          {handover.returnedDate ? formatDate(handover.returnedDate) : "—"}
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
      </div>
    </>
  )
}