"use client"

import Link from "next/link"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { RowActions } from "@/components/shared/row-actions"
import { StatusBadge } from "@/components/shared/status-badge"
import { truncateText } from "@/lib/format"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DEVICE_OWNERSHIP_TONES,
  NETWORK_ACCESS_TONES,
  RECORD_STATUS_TONES,
} from "@/lib/status-tone"
import type { Employee, NetworkDevice, NetworkDeviceType } from "@/types"

export function NetworkDeviceTable({
  devices,
  startIndex = 0,
  deviceTypeById,
  employeeById,
  onDelete,
}: {
  devices: NetworkDevice[]
  /** Zero-based offset of the first row, so row numbers continue across pages. */
  startIndex?: number
  deviceTypeById: Map<string, NetworkDeviceType>
  employeeById: Map<string, Employee>
  onDelete?: (device: NetworkDevice) => void
}) {
  return (
    <Table className="table-fixed">
      <TableCaption className="sr-only">
        Registered network devices with type, ownership, employee, MAC and IP addresses and access
        status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead className="truncate">Device Name</TableHead>
          <TableHead className="truncate">Device Type</TableHead>
          <TableHead className="w-24">Ownership</TableHead>
          <TableHead className="truncate">Employee</TableHead>
          <TableHead className="w-36">MAC Address</TableHead>
          <TableHead className="w-32">IP Address</TableHead>
          <TableHead className="w-24">Status</TableHead>
          <TableHead className="w-32">Network Access</TableHead>
          <TableHead className="w-28 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {devices.map((device, index) => {
          const employee = device.employeeId ? employeeById.get(device.employeeId) : undefined
          return (
            <TableRow key={device.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell className="truncate">
                <Link
                  href={`/network/${device.id}`}
                  title={device.deviceName}
                  className="font-medium text-foreground hover:underline"
                >
                  {truncateText(device.deviceName)}
                </Link>
              </TableCell>
              <TableCell className="truncate text-muted-foreground">
                {deviceTypeById.get(device.deviceTypeId)?.name ?? "—"}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={device.ownership}
                  tone={DEVICE_OWNERSHIP_TONES[device.ownership]}
                />
              </TableCell>
              <TableCell className="truncate">
                {employee ? (
                  <Link
                    href={`/employees/${employee.id}`}
                    title={employee.name}
                    className="text-muted-foreground hover:underline"
                  >
                    {employee.name}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {device.macAddress || "—"}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {device.ipAddress ?? "—"}
              </TableCell>
              <TableCell>
                <StatusBadge status={device.status} tone={RECORD_STATUS_TONES[device.status]} />
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={device.networkAccess}
                  tone={NETWORK_ACCESS_TONES[device.networkAccess]}
                />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${device.deviceName}`}
                  actions={[
                    {
                      label: "View Device",
                      icon: EyeIcon,
                      href: `/network/${device.id}`,
                    },
                    {
                      label: "Edit Device",
                      icon: PencilIcon,
                      href: `/network/${device.id}/edit`,
                    },
                    {
                      label: "Delete",
                      icon: Trash2Icon,
                      variant: "destructive",
                      hidden: !onDelete,
                      onSelect: () => onDelete?.(device),
                    },
                  ]}
                />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}