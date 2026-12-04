"use client"

import Link from "next/link"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { RowActions } from "@/components/shared/row-actions"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatNumber, truncateText } from "@/lib/format"
import { VEHICLE_KEY_STATUS_TONES } from "@/lib/status-tone"
import type {
  Employee,
  Vehicle,
  VehicleKeyHandover,
  VehicleKeyStatus,
  VehicleReading,
} from "@/types"

export function VehicleTable({
  vehicles,
  startIndex = 0,
  activeHandoverByVehicle,
  latestReadingByVehicle,
  employeeById,
  onDelete,
}: {
  vehicles: Vehicle[]
  /** Zero-based offset of the first row, so row numbers continue across pages. */
  startIndex?: number
  activeHandoverByVehicle: Map<string, VehicleKeyHandover>
  latestReadingByVehicle: Map<string, VehicleReading>
  employeeById: Map<string, Employee>
  onDelete?: (vehicle: Vehicle) => void
}) {
  return (
    <Table className="table-fixed">
      <TableCaption className="sr-only">
        Vehicles with registration, key number, key status, current holder and latest meter
        reading
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead className="w-28">Vehicle ID</TableHead>
          <TableHead className="truncate">Vehicle</TableHead>
          <TableHead className="w-36">Registration No.</TableHead>
          <TableHead className="w-28">Key No.</TableHead>
          <TableHead className="w-28">Key Status</TableHead>
          <TableHead className="truncate">Currently With</TableHead>
          <TableHead className="w-32">Last Reading</TableHead>
          <TableHead className="w-28 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vehicles.map((vehicle, index) => {
          const active = activeHandoverByVehicle.get(vehicle.id)
          const holder = active ? employeeById.get(active.employeeId) : undefined
          const latest = latestReadingByVehicle.get(vehicle.id)
          const keyStatus: VehicleKeyStatus = active ? "Issued" : "Available"

          return (
            <TableRow key={vehicle.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {vehicle.vehicleId}
              </TableCell>
              <TableCell className="truncate">
                <Link
                  href={`/vehicles/${vehicle.id}`}
                  title={vehicle.name}
                  className="font-medium text-foreground hover:underline"
                >
                  {truncateText(vehicle.name, 24)}
                </Link>
              </TableCell>
              <TableCell className="font-mono text-xs">{vehicle.registrationNumber}</TableCell>
              <TableCell className="truncate text-muted-foreground">{vehicle.keyNumber}</TableCell>
              <TableCell>
                <StatusBadge status={keyStatus} tone={VEHICLE_KEY_STATUS_TONES[keyStatus]} />
              </TableCell>
              <TableCell className="truncate">
                {active ? (
                  holder ? (
                    <Link
                      href={`/employees/${holder.id}`}
                      title={holder.name}
                      className="text-muted-foreground hover:underline"
                    >
                      {holder.name}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Deleted employee</span>
                  )
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                {latest ? (
                  <>
                    <span className="tabular-nums">{formatNumber(latest.currentReading)}</span>
                    <span className="block text-xs text-muted-foreground">
                      km · {formatDate(latest.date)}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${vehicle.registrationNumber}`}
                  actions={[
                    {
                      label: "View Vehicle",
                      icon: EyeIcon,
                      href: `/vehicles/${vehicle.id}`,
                    },
                    {
                      label: "Edit Vehicle",
                      icon: PencilIcon,
                      href: `/vehicles/${vehicle.id}/edit`,
                    },
                    {
                      label: "Delete",
                      icon: Trash2Icon,
                      variant: "destructive",
                      hidden: !onDelete,
                      onSelect: () => onDelete?.(vehicle),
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
