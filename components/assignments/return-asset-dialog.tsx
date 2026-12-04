"use client"

import * as React from "react"

import { ReturnAssetForm } from "@/components/assignments/assignment-forms"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useAssets, useDepartments, useEmployees } from "@/hooks/use-references"
import type { AssetAssignment, AssetReturnInput } from "@/types"

/**
 * Shared Return Asset workflow. Shows the asset, who is currently holding it and
 * the return details, then closes the active assignment through the service.
 */
export function ReturnAssetDialog({
  assignment,
  open,
  onOpenChange,
  onSubmit,
}: {
  assignment: AssetAssignment | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: AssetReturnInput) => Promise<void>
}) {
  const assets = useAssets()
  const employees = useEmployees()
  const departments = useDepartments()

  const asset = assignment ? assets.byId.get(assignment.assetId) : undefined
  const employee = assignment ? employees.byId.get(assignment.employeeId) : undefined
  const department = employee ? departments.byId.get(employee.departmentId) : undefined
  const brandModel = asset ? [asset.brand, asset.model].filter(Boolean).join(" ") : ""

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Return Asset</SheetTitle>
          <SheetDescription>
            Confirm the return details. The assignment is kept as history and the asset
            moves back to Available.
          </SheetDescription>
        </SheetHeader>

        {assignment ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 rounded-lg border bg-muted/40 p-4 text-sm">
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Asset
                </p>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Asset ID</span>
                  <span className="font-mono text-xs font-medium">
                    {asset?.assetId ?? "Deleted asset"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Asset Type</span>
                  <span className="font-medium">{asset?.category ?? "—"}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Brand / Model</span>
                  <span className="font-medium">{brandModel || "—"}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 border-t pt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Currently Assigned To
                </p>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Employee</span>
                  <span className="font-medium">
                    {employee?.name ?? "Deleted employee"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Employee ID</span>
                  <span className="font-mono text-xs font-medium">
                    {employee?.employeeId ?? "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Department</span>
                  <span className="font-medium">{department?.name ?? "—"}</span>
                </div>
              </div>
            </div>

            <ReturnAssetForm
              key={assignment.id}
              initial={{ condition: asset?.condition ?? "Good" }}
              onSubmit={onSubmit}
              onCancel={() => onOpenChange(false)}
            />
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}