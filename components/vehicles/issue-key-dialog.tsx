"use client"

import * as React from "react"

import { InputField, TextareaField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { useEmployees } from "@/hooks/use-references"
import { todayIso } from "@/lib/format"
import type { Vehicle, VehicleKeyHandoverInput } from "@/types"

/**
 * Issues the key of one vehicle to an active employee. An active key handover
 * is created so the vehicle's key status flips to Issued.
 */
export function IssueKeyDialog({
  vehicle,
  open,
  onOpenChange,
  onSubmit,
}: {
  vehicle: Vehicle | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: Omit<VehicleKeyHandoverInput, "vehicleId">) => Promise<void>
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Issue Vehicle Key</SheetTitle>
          <SheetDescription>
            Hand this vehicle&apos;s key to an employee. The vehicle stays in the register; its key
            status becomes Issued until the key is returned.
          </SheetDescription>
        </SheetHeader>

        {vehicle ? (
          <IssueKeyForm
            vehicle={vehicle}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

/** Mounted only while the sheet is open, so its state starts clean each time. */
function IssueKeyForm({
  vehicle,
  onSubmit,
  onCancel,
}: {
  vehicle: Vehicle
  onSubmit: (input: Omit<VehicleKeyHandoverInput, "vehicleId">) => Promise<void>
  onCancel: () => void
}) {
  const employees = useEmployees()
  const [employeeId, setEmployeeId] = React.useState("")
  const [givenDate, setGivenDate] = React.useState(todayIso())
  const [remarks, setRemarks] = React.useState("")
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const employeeOptions = React.useMemo(
    () =>
      employees.items
        .filter((employee) => employee.status === "Active")
        .map((employee) => ({
          label: `${employee.name} (${employee.employeeId})`,
          value: employee.id,
          description: employee.contactNo ?? undefined,
        })),
    [employees.items]
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!employeeId) {
      nextErrors.employeeId = "Select an employee to receive the key."
    }
    if (!givenDate) {
      nextErrors.givenDate = "Given date is required."
    }
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({ employeeId, givenDate, remarks: remarks.trim() || null })
      onCancel()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The key could not be issued.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-4 text-sm">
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

      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <SelectField
        id="vehicle-key-employee"
        label="Give key to"
        value={employeeId}
        onValueChange={(value) => {
          setEmployeeId(value)
          setErrors((current) => ({ ...current, employeeId: "" }))
        }}
        options={employeeOptions}
        placeholder="Select an employee"
        required
        error={errors.employeeId}
        searchPlaceholder="Search employees"
        emptyMessage="No active employees found."
      />
      <InputField
        id="vehicle-key-given-date"
        label="Given Date"
        type="date"
        value={givenDate}
        onValueChange={(value) => {
          setGivenDate(value)
          setErrors((current) => ({ ...current, givenDate: "" }))
        }}
        required
        error={errors.givenDate}
      />
      <TextareaField
        id="vehicle-key-given-remarks"
        label="Remarks"
        value={remarks}
        onValueChange={setRemarks}
        placeholder="Optional note recorded with the handover."
        rows={3}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Issuing…" : "Issue Key"}
        </Button>
      </div>
    </form>
  )
}
