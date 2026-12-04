"use client"

import Link from "next/link"
import { EyeIcon, PencilIcon } from "lucide-react"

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
import { formatNumber } from "@/lib/format"
import { RECORD_STATUS_TONES } from "@/lib/status-tone"
import type { Department, DepartmentEmployeeCounts } from "@/types"

export function DepartmentTable({
  departments,
  counts,
  startIndex = 0,
}: {
  departments: Department[]
  counts: Record<string, DepartmentEmployeeCounts>
  startIndex?: number
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Departments with code, employee totals, active and inactive counts and status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead>Department</TableHead>
          <TableHead className="w-32">Department Code</TableHead>
          <TableHead className="w-32 text-right">Total Employees</TableHead>
          <TableHead className="w-32 text-right">Active Employees</TableHead>
          <TableHead className="w-32 text-right">Inactive Employees</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {departments.map((department, index) => {
          const count = counts[department.id] ?? { total: 0, active: 0, inactive: 0 }
          return (
            <TableRow key={department.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell>
                <Link
                  href={`/departments/${department.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {department.name}
                </Link>
              </TableCell>
              <TableCell className="font-mono text-xs tracking-wide text-muted-foreground">
                {department.code}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(count.total)}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(count.active)}</TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {formatNumber(count.inactive)}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={department.status}
                  tone={RECORD_STATUS_TONES[department.status]}
                />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${department.name}`}
                  actions={[
                    {
                      label: "View Department",
                      icon: EyeIcon,
                      href: `/departments/${department.id}`,
                    },
                    {
                      label: "Edit Department",
                      icon: PencilIcon,
                      href: `/departments/${department.id}/edit`,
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