"use client"

import Link from "next/link"
import { EyeIcon, LogInIcon, LogOutIcon, PencilIcon, TrashIcon } from "lucide-react"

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
import { formatDate, formatTime } from "@/lib/format"
import { VISITOR_STATUS_TONES } from "@/lib/status-tone"
import type { Department, Employee, Visitor } from "@/types"

export function VisitorTable({
  visitors,
  employeeById,
  departmentById,
  startIndex = 0,
  onEdit,
  onCheckIn,
  onCheckOut,
  onDelete,
}: {
  visitors: Visitor[]
  employeeById: Map<string, Employee>
  departmentById: Map<string, Department>
  /** Zero-based offset of the first row, so row numbers continue across pages. */
  startIndex?: number
  onEdit: (visitor: Visitor) => void
  onCheckIn: (visitor: Visitor) => void
  onCheckOut: (visitor: Visitor) => void
  onDelete: (visitor: Visitor) => void
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Visitors with contact, person to meet, department, purpose, check-in and
        check-out times
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-14">Sr. No.</TableHead>
          <TableHead>Visitor</TableHead>
          <TableHead>Contact No.</TableHead>
          <TableHead>Person to Meet</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Purpose</TableHead>
          <TableHead className="w-28">Visit Date</TableHead>
          <TableHead className="w-24">Check-In</TableHead>
          <TableHead className="w-24">Check-Out</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {visitors.map((visitor, index) => {
          const person = employeeById.get(visitor.personToMeetEmployeeId)
          const department = person ? departmentById.get(person.departmentId) : undefined
          return (
            <TableRow key={visitor.id}>
              <TableCell className="tabular-nums text-muted-foreground">
                {startIndex + index + 1}
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <Link
                    href={`/reception/visitors/${visitor.id}`}
                    className="font-medium text-foreground hover:underline"
                  >
                    {visitor.name}
                  </Link>
                  <span className="font-mono text-xs text-muted-foreground">
                    {visitor.visitorId}
                  </span>
                  <span className="text-xs text-muted-foreground">{visitor.cnic}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{visitor.phone}</TableCell>
              <TableCell>
                {person ? (
                  <Link
                    href={`/employees/${person.id}`}
                    className="text-foreground hover:underline"
                  >
                    {person.name}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {department?.name ?? "—"}
              </TableCell>
              <TableCell className="max-w-60 whitespace-normal text-muted-foreground">
                {visitor.purpose}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {visitor.checkIn ? formatDate(visitor.checkIn) : "—"}
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatTime(visitor.checkIn)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatTime(visitor.checkOut)}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={visitor.status}
                  tone={VISITOR_STATUS_TONES[visitor.status]}
                />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${visitor.name}`}
                  actions={[
                    {
                      label: "View visitor",
                      icon: EyeIcon,
                      href: `/reception/visitors/${visitor.id}`,
                    },
                    {
                      label: "Check in",
                      icon: LogInIcon,
                      onSelect: () => onCheckIn(visitor),
                      hidden: visitor.status !== "Expected",
                    },
                    {
                      label: "Check out",
                      icon: LogOutIcon,
                      onSelect: () => onCheckOut(visitor),
                      hidden: visitor.status !== "Inside",
                    },
                    {
                      label: "Edit visitor",
                      icon: PencilIcon,
                      onSelect: () => onEdit(visitor),
                    },
                    {
                      label: "Delete visitor",
                      icon: TrashIcon,
                      variant: "destructive",
                      onSelect: () => onDelete(visitor),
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