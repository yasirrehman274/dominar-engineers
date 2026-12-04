"use client"

import Link from "next/link"
import { EyeIcon, PencilIcon, RotateCcwIcon, TrashIcon } from "lucide-react"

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
import { extractMacAddress, formatDate } from "@/lib/format"
import { ASSIGNMENT_STATUS_TONES } from "@/lib/status-tone"
import type { Asset, AssetAssignment, Department, Employee } from "@/types"

export function AssignmentTable({
  assignments,
  assetById,
  employeeById,
  departmentById,
  startIndex = 0,
  onEdit,
  onReturn,
  onDelete,
}: {
  assignments: AssetAssignment[]
  assetById: Map<string, Asset>
  employeeById: Map<string, Employee>
  departmentById: Map<string, Department>
  startIndex?: number
  onEdit: (assignment: AssetAssignment) => void
  onReturn: (assignment: AssetAssignment) => void
  onDelete: (assignment: AssetAssignment) => void
}) {
  return (
    <Table className="table-fixed">
      <TableCaption className="sr-only">
        Asset assignments with asset, employee, department, dates and status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead className="w-28 truncate">Asset</TableHead>
          <TableHead className="w-24 truncate">Type</TableHead>
          <TableHead className="truncate">Brand / Model</TableHead>
          <TableHead className="w-36 truncate">Serial / MAC</TableHead>
          <TableHead className="truncate">Assigned To</TableHead>
          <TableHead className="truncate">Department</TableHead>
          <TableHead className="w-28">Assigned Date</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-36 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assignments.map((assignment, index) => {
          const asset = assetById.get(assignment.assetId)
          const employee = employeeById.get(assignment.employeeId)
          const department = employee ? departmentById.get(employee.departmentId) : undefined
          const isActive = assignment.status === "Active"
          const mac = extractMacAddress(asset?.remarks)
          const serialOrMac = asset?.serialNumber || mac || "—"
          const brandModel = asset
            ? [asset.brand, asset.model].filter(Boolean).join(" ") || "—"
            : "—"

          return (
            <TableRow key={assignment.id}>
              <TableCell className="tabular-nums text-muted-foreground">
                {startIndex + index + 1}
              </TableCell>
              <TableCell className="truncate">
                {asset ? (
                  <Link
                    href={`/assets/${asset.id}`}
                    title={asset.assetId}
                    className="font-mono text-xs font-medium hover:underline"
                  >
                    {asset.assetId}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Deleted asset</span>
                )}
              </TableCell>
              <TableCell className="truncate text-sm">
                {asset?.category ?? "—"}
              </TableCell>
              <TableCell className="truncate text-sm" title={brandModel}>
                {brandModel}
              </TableCell>
              <TableCell className="truncate font-mono text-xs" title={serialOrMac}>
                {serialOrMac}
              </TableCell>
              <TableCell className="truncate">
                {employee ? (
                  <Link
                    href={`/employees/${employee.id}`}
                    title={employee.name}
                    className="font-medium hover:underline"
                  >
                    {employee.name}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Deleted employee</span>
                )}
                <span className="block truncate font-mono text-xs text-muted-foreground">
                  {employee?.employeeId ?? "—"}
                </span>
              </TableCell>
              <TableCell className="truncate text-sm" title={department?.name ?? "—"}>
                {department?.name ?? "—"}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDate(assignment.assignedDate)}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={assignment.status}
                  tone={ASSIGNMENT_STATUS_TONES[assignment.status]}
                />
                {assignment.returnedDate ? (
                  <span
                    className="block truncate text-xs text-muted-foreground"
                    title={`Returned ${formatDate(assignment.returnedDate)}`}
                  >
                    Returned {formatDate(assignment.returnedDate)}
                  </span>
                ) : null}
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${asset?.assetId ?? "assignment"}`}
                  actions={[
                    {
                      label: "View asset",
                      icon: EyeIcon,
                      href: asset ? `/assets/${asset.id}` : undefined,
                      hidden: !asset,
                    },
                    {
                      label: "Edit assignment",
                      icon: PencilIcon,
                      onSelect: () => onEdit(assignment),
                    },
                    {
                      label: "Record return",
                      icon: RotateCcwIcon,
                      onSelect: () => onReturn(assignment),
                      hidden: !isActive,
                    },
                    {
                      label: "Delete record",
                      icon: TrashIcon,
                      variant: "destructive",
                      onSelect: () => onDelete(assignment),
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