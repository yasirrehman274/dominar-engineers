"use client"

import Link from "next/link"
import {
  CheckCircle2Icon,
  EyeIcon,
  InboxIcon,
  PencilIcon,
  RotateCcwIcon,
  TrashIcon,
} from "lucide-react"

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
import { formatDate } from "@/lib/format"
import { PARCEL_STATUS_TONES } from "@/lib/status-tone"
import type { Department, Employee, Parcel, ParcelStatus } from "@/types"

const NEXT_STATUS: Record<ParcelStatus, ParcelStatus | null> = {
  Pending: "Received",
  Received: "Delivered",
  Delivered: null,
  Returned: null,
}

export function ParcelTable({
  parcels,
  employeeById,
  departmentById,
  startIndex = 0,
  onEdit,
  onStatusChange,
  onDelete,
}: {
  parcels: Parcel[]
  employeeById: Map<string, Employee>
  departmentById: Map<string, Department>
  /** Zero-based offset of the first row, so row numbers continue across pages. */
  startIndex?: number
  onEdit: (parcel: Parcel) => void
  onStatusChange: (parcel: Parcel, status: ParcelStatus) => void
  onDelete: (parcel: Parcel) => void
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Parcels with courier, tracking, sender, recipient, department and status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-14">Sr. No.</TableHead>
          <TableHead>Parcel</TableHead>
          <TableHead>Courier</TableHead>
          <TableHead>Received From</TableHead>
          <TableHead>For</TableHead>
          <TableHead className="w-28">Date</TableHead>
          <TableHead className="w-32">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {parcels.map((parcel, index) => {
          const recipient = parcel.receivedForEmployeeId
            ? employeeById.get(parcel.receivedForEmployeeId)
            : undefined
          const department = parcel.departmentId
            ? departmentById.get(parcel.departmentId)
            : undefined
          const receiver = parcel.receivedByEmployeeId
            ? employeeById.get(parcel.receivedByEmployeeId)
            : undefined
          const next = NEXT_STATUS[parcel.status]

          return (
            <TableRow key={parcel.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-xs font-medium text-foreground">
                    {parcel.parcelId}
                  </span>
                  <span className="max-w-40 truncate text-xs text-muted-foreground">
                    {parcel.remarks ?? "—"}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-foreground">{parcel.courier}</span>
                <span className="block font-mono text-xs text-muted-foreground">
                  {parcel.trackingNumber}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">{parcel.receivedFrom}</TableCell>
              <TableCell>
                {recipient ? (
                  <Link
                    href={`/employees/${recipient.id}`}
                    className="font-medium hover:underline"
                  >
                    {recipient.name}
                  </Link>
                ) : department ? (
                  <span className="text-muted-foreground">{department.name}</span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
                <span className="block text-xs text-muted-foreground">
                  {receiver ? `Logged by ${receiver.name}` : ""}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDate(parcel.date)}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={parcel.status}
                  tone={PARCEL_STATUS_TONES[parcel.status]}
                />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${parcel.parcelId}`}
                  actions={[
                    {
                      label: "View parcel",
                      icon: EyeIcon,
                      href: `/reception/parcels/${parcel.id}`,
                    },
                    {
                      label: "Mark as received",
                      icon: InboxIcon,
                      onSelect: () => onStatusChange(parcel, "Received"),
                      hidden: next !== "Received",
                    },
                    {
                      label: "Mark as delivered",
                      icon: CheckCircle2Icon,
                      onSelect: () => onStatusChange(parcel, "Delivered"),
                      hidden: next !== "Delivered",
                    },
                    {
                      label: "Mark as returned",
                      icon: RotateCcwIcon,
                      onSelect: () => onStatusChange(parcel, "Returned"),
                      hidden: parcel.status === "Returned" || parcel.status === "Pending",
                    },
                    {
                      label: "Edit parcel",
                      icon: PencilIcon,
                      onSelect: () => onEdit(parcel),
                    },
                    {
                      label: "Delete parcel",
                      icon: TrashIcon,
                      variant: "destructive",
                      onSelect: () => onDelete(parcel),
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