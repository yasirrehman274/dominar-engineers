"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField, TextareaField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useEmployees } from "@/hooks/use-references"
import type { Visitor, VisitorInput } from "@/types"

interface VisitorFormState {
  visitorId: string
  name: string
  cnic: string
  phone: string
  personToMeetEmployeeId: string
  purpose: string
  checkIn: string
  remarks: string
}

function toState(visitor?: Visitor): VisitorFormState {
  if (!visitor) {
    return {
      visitorId: "",
      name: "",
      cnic: "",
      phone: "",
      personToMeetEmployeeId: "",
      purpose: "",
      checkIn: "",
      remarks: "",
    }
  }
  return {
    visitorId: visitor.visitorId,
    name: visitor.name,
    cnic: visitor.cnic,
    phone: visitor.phone,
    personToMeetEmployeeId: visitor.personToMeetEmployeeId,
    purpose: visitor.purpose,
    checkIn: visitor.checkIn ?? "",
    remarks: visitor.remarks ?? "",
  }
}

const EMAIL_FREE_PATTERN = /^\d{5}-?\d{7}-?\d{1}$/

function validate(state: VisitorFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.visitorId.trim()) {
    errors.visitorId = "Visitor ID is required."
  }
  if (!state.name.trim()) {
    errors.name = "Visitor name is required."
  }
  if (!state.cnic.trim()) {
    errors.cnic = "CNIC is required."
  } else if (!EMAIL_FREE_PATTERN.test(state.cnic.trim())) {
    errors.cnic = "Use the 13 digit CNIC format, e.g. 35202-1234567-1."
  }
  if (!state.phone.trim()) {
    errors.phone = "Phone number is required."
  }
  if (!state.personToMeetEmployeeId) {
    errors.personToMeetEmployeeId = "Choose the person being visited."
  }
  if (!state.purpose.trim()) {
    errors.purpose = "State the purpose of the visit."
  }
  return errors
}

export function VisitorForm({
  initial,
  existingVisitorIds,
  onSubmit,
  onCancel,
  submitLabel = "Save visitor",
}: {
  initial?: Visitor
  existingVisitorIds: string[]
  onSubmit: (input: VisitorInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const employees = useEmployees()
  const [state, setState] = React.useState<VisitorFormState>(() => {
    const base = toState(initial)
    if (!initial) {
      base.visitorId = suggestVisitorId(existingVisitorIds)
    }
    return base
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof VisitorFormState>(key: K, value: VisitorFormState[K]) => {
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
        visitorId: state.visitorId.trim().toUpperCase(),
        name: state.name.trim(),
        cnic: state.cnic.trim(),
        phone: state.phone.trim(),
        personToMeetEmployeeId: state.personToMeetEmployeeId,
        purpose: state.purpose.trim(),
        checkIn: state.checkIn ? state.checkIn.replace(" ", "T") : null,
        remarks: state.remarks.trim() || undefined,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The visitor could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit visitor" : "Visitor details"}
        description="Leave check-in blank to register a visitor who is only expected."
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
          <FormSection title="Identity" columns={2}>
            <InputField
              id="visitor-id"
              label="Visitor ID"
              value={state.visitorId}
              onValueChange={(value) => update("visitorId", value.toUpperCase())}
              placeholder="e.g. DE-VIS-016"
              required
              autoComplete="off"
              maxLength={14}
              error={errors.visitorId}
              hint="Reference printed on the gate pass."
            />
            <InputField
              id="visitor-name"
              label="Visitor Name"
              value={state.name}
              onValueChange={(value) => update("name", value)}
              placeholder="e.g. Ahmed Raza"
              required
              autoComplete="off"
              error={errors.name}
            />
            <InputField
              id="visitor-cnic"
              label="CNIC"
              value={state.cnic}
              onValueChange={(value) => update("cnic", value)}
              placeholder="35202-1234567-1"
              required
              autoComplete="off"
              error={errors.cnic}
            />
            <InputField
              id="visitor-phone"
              label="Phone"
              value={state.phone}
              onValueChange={(value) => update("phone", value)}
              placeholder="+92 300 1234567"
              required
              autoComplete="off"
              error={errors.phone}
            />
          </FormSection>

          <FormSection title="Visit" columns={2}>
            <SelectField
              id="visitor-person"
              label="Person to Meet"
              value={state.personToMeetEmployeeId}
              onValueChange={(value) => update("personToMeetEmployeeId", value)}
              options={employees.options}
              placeholder="Select an employee"
              required
              error={errors.personToMeetEmployeeId}
            />
            <InputField
              id="visitor-purpose"
              label="Purpose of Visit"
              value={state.purpose}
              onValueChange={(value) => update("purpose", value)}
              placeholder="e.g. Project discussion, delivery, interview"
              required
              autoComplete="off"
              error={errors.purpose}
            />
            <InputField
              id="visitor-checkin"
              label="Check-in Time"
              type="datetime-local"
              value={state.checkIn}
              onValueChange={(value) => update("checkIn", value)}
              hint="Leave blank until the visitor arrives."
            />
            <TextareaField
              id="visitor-remarks"
              label="Remarks"
              value={state.remarks}
              onValueChange={(value) => update("remarks", value)}
              placeholder="Anything the front desk should remember."
              rows={3}
              className="sm:col-span-2"
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}

/** Suggests the next printed visitor ID. */
export function suggestVisitorId(existing: string[]): string {
  let highest = 0
  for (const id of existing) {
    if (!id.startsWith("DE-VIS-")) {
      continue
    }
    const value = Number.parseInt(id.slice("DE-VIS-".length), 10)
    if (Number.isFinite(value) && value > highest) {
      highest = value
    }
  }
  return `DE-VIS-${String(highest + 1).padStart(3, "0")}`
}