"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField, TextareaField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useDepartments, useEmployees, useReceptionStaff } from "@/hooks/use-references"
import { COURIERS, PARCEL_STATUSES } from "@/lib/constants"
import { todayIso } from "@/lib/format"
import type { Parcel, ParcelInput, ParcelStatus } from "@/types"

interface ParcelFormState {
  parcelId: string
  date: string
  courier: string
  trackingNumber: string
  receivedFrom: string
  receivedForEmployeeId: string
  departmentId: string
  receivedByEmployeeId: string
  status: ParcelStatus
  remarks: string
}

function toState(parcel?: Parcel): ParcelFormState {
  if (!parcel) {
    return {
      parcelId: "",
      date: todayIso(),
      courier: "",
      trackingNumber: "",
      receivedFrom: "",
      receivedForEmployeeId: "",
      departmentId: "",
      receivedByEmployeeId: "",
      status: "Pending",
      remarks: "",
    }
  }
  return {
    parcelId: parcel.parcelId,
    date: parcel.date,
    courier: parcel.courier,
    trackingNumber: parcel.trackingNumber,
    receivedFrom: parcel.receivedFrom,
    receivedForEmployeeId: parcel.receivedForEmployeeId ?? "",
    departmentId: parcel.departmentId ?? "",
    receivedByEmployeeId: parcel.receivedByEmployeeId ?? "",
    status: parcel.status,
    remarks: parcel.remarks ?? "",
  }
}

function validate(state: ParcelFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.parcelId.trim()) {
    errors.parcelId = "Parcel ID is required."
  }
  if (!state.date) {
    errors.date = "Date is required."
  }
  if (!state.courier) {
    errors.courier = "Choose a courier."
  }
  if (!state.trackingNumber.trim()) {
    errors.trackingNumber = "Tracking number is required."
  }
  if (!state.receivedFrom.trim()) {
    errors.receivedFrom = "Sender name is required."
  }
  return errors
}

export function ParcelForm({
  initial,
  existingParcelIds,
  onSubmit,
  onCancel,
  submitLabel = "Save parcel",
}: {
  initial?: Parcel
  existingParcelIds: string[]
  onSubmit: (input: ParcelInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const departments = useDepartments()
  const employees = useEmployees()
  const receptionStaff = useReceptionStaff()
  const [state, setState] = React.useState<ParcelFormState>(() => {
    const base = toState(initial)
    if (!initial) {
      base.parcelId = suggestParcelId(existingParcelIds)
    }
    return base
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof ParcelFormState>(key: K, value: ParcelFormState[K]) => {
    setState((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(state)
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        parcelId: state.parcelId.trim().toUpperCase(),
        date: state.date,
        courier: state.courier,
        trackingNumber: state.trackingNumber.trim(),
        receivedFrom: state.receivedFrom.trim(),
        receivedForEmployeeId: state.receivedForEmployeeId || null,
        departmentId: state.departmentId || null,
        receivedByEmployeeId: state.receivedByEmployeeId || null,
        status: state.status,
        remarks: state.remarks.trim() || undefined,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The parcel could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit parcel" : "New parcel"}
        description="Log every incoming package so nothing is left untracked at reception."
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onCancel ? (
              <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : submitLabel}
            </Button>
          </div>
        }
      >
        {formError ? (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {formError}
          </div>
        ) : null}

        <div className="flex flex-col gap-6">
          <FormSection title="Shipment" columns={2}>
            <InputField
              id="parcel-id"
              label="Parcel ID"
              value={state.parcelId}
              onValueChange={(value) => update("parcelId", value.toUpperCase())}
              placeholder="e.g. DE-PCL-015"
              required
              autoComplete="off"
              maxLength={14}
              error={errors.parcelId}
            />
            <InputField
              id="parcel-date"
              label="Date Received"
              type="date"
              value={state.date}
              onValueChange={(value) => update("date", value)}
              required
              error={errors.date}
            />
            <SelectField
              id="parcel-courier"
              label="Courier"
              value={state.courier}
              onValueChange={(value) => update("courier", value)}
              options={COURIERS.map((courier) => ({ label: courier, value: courier }))}
              placeholder="Select a courier"
              required
              error={errors.courier}
            />
            <InputField
              id="parcel-tracking"
              label="Tracking Number"
              value={state.trackingNumber}
              onValueChange={(value) => update("trackingNumber", value.toUpperCase())}
              placeholder="e.g. 1234567890"
              required
              autoComplete="off"
              error={errors.trackingNumber}
            />
            <InputField
              id="parcel-from"
              label="Received From"
              value={state.receivedFrom}
              onValueChange={(value) => update("receivedFrom", value)}
              placeholder="e.g. Karachi Courier Depot"
              required
              autoComplete="off"
              className="sm:col-span-2"
              error={errors.receivedFrom}
            />
          </FormSection>

          <FormSection title="Routing" columns={2}>
            <SelectField
              id="parcel-for"
              label="Received For"
              value={state.receivedForEmployeeId}
              onValueChange={(value) => update("receivedForEmployeeId", value)}
              options={employees.options}
              placeholder="Leave blank for general mail"
            />
            <SelectField
              id="parcel-department"
              label="Department"
              value={state.departmentId}
              onValueChange={(value) => update("departmentId", value)}
              options={departments.options}
              placeholder="Leave blank if not applicable"
            />
            <SelectField
              id="parcel-received-by"
              label="Received By"
              value={state.receivedByEmployeeId}
              onValueChange={(value) => update("receivedByEmployeeId", value)}
              options={receptionStaff.options}
              placeholder="Reception staff member"
              hint="Defaults to whoever is on the desk."
            />
            <SelectField
              id="parcel-status"
              label="Status"
              value={state.status}
              onValueChange={(value) => update("status", value as ParcelStatus)}
              options={PARCEL_STATUSES.map((item) => ({ label: item, value: item }))}
              required
            />
            <TextareaField
              id="parcel-remarks"
              label="Remarks"
              value={state.remarks}
              onValueChange={(value) => update("remarks", value)}
              placeholder="Condition on arrival, signature notes."
              rows={3}
              className="sm:col-span-2"
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}

/** Suggests the next printed parcel ID. */
function suggestParcelId(existing: string[]): string {
  let highest = 0
  for (const id of existing) {
    if (!id.startsWith("DE-PCL-")) {
      continue
    }
    const value = Number.parseInt(id.slice("DE-PCL-".length), 10)
    if (Number.isFinite(value) && value > highest) {
      highest = value
    }
  }
  return `DE-PCL-${String(highest + 1).padStart(3, "0")}`
}