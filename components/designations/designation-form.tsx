"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useDepartments } from "@/hooks/use-references"
import { RECORD_STATUSES } from "@/lib/constants"
import type { Designation, DesignationInput, RecordStatus } from "@/types"

interface DesignationFormState {
  name: string
  departmentId: string
  status: RecordStatus
}

const EMPTY: DesignationFormState = { name: "", departmentId: "", status: "Active" }

function toState(designation?: Designation): DesignationFormState {
  if (!designation) {
    return EMPTY
  }
  return {
    name: designation.name,
    departmentId: designation.departmentId,
    status: designation.status,
  }
}

function validate(state: DesignationFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.name.trim()) {
    errors.name = "Designation name is required."
  }
  if (!state.departmentId) {
    errors.departmentId = "Choose the owning department."
  }
  return errors
}

export function DesignationForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save designation",
}: {
  initial?: Designation
  onSubmit: (input: DesignationInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const departments = useDepartments()
  const [state, setState] = React.useState<DesignationFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof DesignationFormState>(
    key: K,
    value: DesignationFormState[K]
  ) => {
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
        name: state.name.trim(),
        departmentId: state.departmentId,
        status: state.status,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The designation could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit designation" : "Designation details"}
        description="A designation is a job title inside one department."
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
              id="designation-name"
              label="Designation Name"
              value={state.name}
              onValueChange={(value) => update("name", value)}
              placeholder="e.g. Procurement Officer"
              required
              autoComplete="off"
              error={errors.name}
            />
            <SelectField
              id="designation-department"
              label="Department"
              value={state.departmentId}
              onValueChange={(value) => update("departmentId", value)}
              options={departments.options}
              placeholder={departments.loading ? "Loading departments…" : "Select a department"}
              required
              error={errors.departmentId}
            />
          </FormSection>

          <FormSection title="Availability" columns={2}>
            <SelectField
              id="designation-status"
              label="Status"
              value={state.status}
              onValueChange={(value) => update("status", value as RecordStatus)}
              options={RECORD_STATUSES.map((status) => ({ label: status, value: status }))}
              hint="Inactive designations stay on past records but cannot be selected."
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}