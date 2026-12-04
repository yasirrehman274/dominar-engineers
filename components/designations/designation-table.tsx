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
import type { Department, Designation, DesignationEmployeeCounts } from "@/types"

export function DesignationTable({
  designations,
  departmentById,
  counts,
  startIndex = 0,
}: {
  designations: Designation[]
  departmentById: Map<string, Department>
  counts: Record<string, DesignationEmployeeCounts>
  startIndex?: number
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Designations with department, employee count and status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead>Designation</TableHead>
          <TableHead>Department</TableHead>
          <TableHead className="w-32 text-right">Employee Count</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {designations.map((designation, index) => {
          const department = departmentById.get(designation.departmentId)
          const count = counts[designation.id] ?? { total: 0, active: 0, inactive: 0 }
          return (
            <TableRow key={designation.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell>
                <Link
                  href={`/designations/${designation.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {designation.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {department ? (
                  <span className="inline-flex items-center gap-1.5">
                    {department.name}
                    <span className="font-mono text-xs text-muted-foreground/70">
                      {department.code}
                    </span>
                  </span>
                ) : (
                  "Unknown department"
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(count.total)}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={designation.status}
                  tone={RECORD_STATUS_TONES[designation.status]}
                />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${designation.name}`}
                  actions={[
                    {
                      label: "View Designation",
                      icon: EyeIcon,
                      href: `/designations/${designation.id}`,
                    },
                    {
                      label: "Edit Designation",
                      icon: PencilIcon,
                      href: `/designations/${designation.id}/edit`,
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