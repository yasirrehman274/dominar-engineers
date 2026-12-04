"use client"

import Link from "next/link"
import { EyeIcon, PencilIcon, PhoneIcon } from "lucide-react"

import { RowActions } from "@/components/shared/row-actions"
import { StatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { initialsOf } from "@/lib/format"
import { EMPLOYEE_STATUS_TONES } from "@/lib/status-tone"
import type { Department, Designation, Employee } from "@/types"

export function EmployeeTable({
  employees,
  departmentById,
  designationById,
  startIndex = 0,
  showDepartment = true,
}: {
  employees: Employee[]
  departmentById: Map<string, Department>
  designationById: Map<string, Designation>
  startIndex?: number
  /** Hide the Department column when the table is already scoped to one. */
  showDepartment?: boolean
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Employees with EMP ID, designation, contact number and status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead className="w-24">EMP ID</TableHead>
          <TableHead className="min-w-44">Employee Name</TableHead>
          {showDepartment ? <TableHead className="min-w-40">Department</TableHead> : null}
          <TableHead className="min-w-52">Designation</TableHead>
          <TableHead className="min-w-40">Contact No.</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((employee, index) => {
          const department = departmentById.get(employee.departmentId)
          const designation = designationById.get(employee.designationId)
          return (
            <TableRow key={employee.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {employee.employeeId}
              </TableCell>
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-8 shrink-0">
                    <AvatarFallback className="text-xs">
                      {initialsOf(employee.name)}
                    </AvatarFallback>
                  </Avatar>
                  <Link
                    href={`/employees/${employee.id}`}
                    className="truncate font-medium text-foreground hover:underline"
                  >
                    {employee.name}
                  </Link>
                </div>
              </TableCell>
              {showDepartment ? (
                <TableCell className="truncate text-muted-foreground">
                  {department?.name ?? "—"}
                </TableCell>
              ) : null}
              <TableCell className="truncate">{designation?.name ?? "—"}</TableCell>
              <TableCell className="text-muted-foreground">
                {employee.contactNo ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                    <PhoneIcon className="size-3 shrink-0" />
                    {employee.contactNo}
                  </span>
                ) : (
                  "Not provided"
                )}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={employee.status}
                  tone={EMPLOYEE_STATUS_TONES[employee.status]}
                />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${employee.name}`}
                  actions={[
                    {
                      label: "View Employee",
                      icon: EyeIcon,
                      href: `/employees/${employee.id}`,
                    },
                    {
                      label: "Edit Employee",
                      icon: PencilIcon,
                      href: `/employees/${employee.id}/edit`,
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