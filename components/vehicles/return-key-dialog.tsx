"use client"

import * as React from "react"

import { InputField, TextareaField } from "@/components/shared/input-field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import { formatDate, todayIso } from "@/lib/format"
import type { Vehicle, VehicleKeyHandover, VehicleKeyReturnInput } from "@/types"

/**
 * Closes the active key handover for a vehicle. The handover record is kept as
 * history, and the vehicle's key returns to Available.
 */
export function ReturnKeyDialog({
  vehicle,
  handover,
  open,
  onOpenChange,
  onSubmit,
}: {
  vehicle: Vehicle | null
  handover: VehicleKeyHandover | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: VehicleKeyReturnInput) => Promise<void>
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Return Vehicle Key</SheetTitle>
          <SheetDescription>
            Confirm the return. The handover is kept as history and the key becomes Available.
          </SheetDescription>
        </SheetHeader>

        {vehicle && handover ? (
          <ReturnKeyForm
            vehicle={vehicle}
            handover={handover}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

/** Mounted only while the sheet is open, so its state starts clean each time. */
function ReturnKeyForm({
  vehicle,
  handover,
  onSubmit,
  onCancel,
}: {
  vehicle: Vehicle
  handover: VehicleKeyHandover
  onSubmit: (input: VehicleKeyReturnInput) => Promise<void>
  onCancel: () => void
}) {
  const employees = useEmployees()
  const departments = useDepartments()
  const [returnedDate, setReturnedDate] = React.useState(todayIso())
  const [remarks, setRemarks] = React.useState("")
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const employee = employees.byId.get(handover.employeeId)
  const department = employee ? departments.byId.get(employee.departmentId) : undefined

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!returnedDate) {
      nextErrors.returnedDate = "Return date is required."
    } else if (returnedDate < handover.givenDate) {
      nextErrors.returnedDate = "Return date cannot be before the given date."
    }
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({ returnedDate, remarks: remarks.trim() || null })
      onCancel()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The key could not be returned.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Vehicle
          </p>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Vehicle</span>
            <span className="font-medium">{vehicle.name}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Registration</span>
            <span className="font-mono text-xs font-medium">{vehicle.registrationNumber}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Key No.</span>
            <span className="font-medium">{vehicle.keyNumber}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 border-t pt-3">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Currently Held By
          </p>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Employee</span>
            <span className="font-medium">{employee?.name ?? "Deleted employee"}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Employee ID</span>
            <span className="font-mono text-xs font-medium">{employee?.employeeId ?? "—"}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Department</span>
            <span className="font-medium">{department?.name ?? "—"}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Given On</span>
            <span className="font-medium">{formatDate(handover.givenDate)}</span>
          </div>
        </div>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <InputField
        id="vehicle-key-return-date"
        label="Return Date"
        type="date"
        value={returnedDate}
        onValueChange={(value) => {
          setReturnedDate(value)
          setErrors((current) => ({ ...current, returnedDate: "" }))
        }}
        required
        error={errors.returnedDate}
      />
      <TextareaField
        id="vehicle-key-return-remarks"
        label="Remarks"
        value={remarks}
        onValueChange={setRemarks}
        placeholder="Optional note recorded with the return."
        rows={3}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Returning…" : "Return Key"}
        </Button>
      </div>
    </form>
  )
}
