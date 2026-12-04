"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { RECORD_STATUSES } from "@/lib/constants"
import type { Department, DepartmentInput, RecordStatus } from "@/types"

interface DepartmentFormState {
  name: string
  code: string
  description: string
  status: RecordStatus
}

const EMPTY: DepartmentFormState = {
  name: "",
  code: "",
  description: "",
  status: "Active",
}

function toState(department?: Department): DepartmentFormState {
  if (!department) {
    return EMPTY
  }
  return {
    name: department.name,
    code: department.code,
    description: department.description ?? "",
    status: department.status,
  }
}

function validate(state: DepartmentFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.name.trim()) {
    errors.name = "Department name is required."
  }
  if (!state.code.trim()) {
    errors.code = "Department code is required."
  } else if (!/^[A-Za-z0-9&/ -]{2,12}$/.test(state.code.trim())) {
    errors.code = "Use 2–12 letters, numbers, spaces or & / - only."
  }
  return errors
}

export function DepartmentForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save department",
}: {
  initial?: Department
  onSubmit: (input: DepartmentInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [state, setState] = React.useState<DepartmentFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const fieldId = (name: string) => `department-${name}`
  const update = <K extends keyof DepartmentFormState>(key: K, value: DepartmentFormState[K]) => {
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
        code: state.code.trim().toUpperCase(),
        description: state.description.trim() || undefined,
        status: state.status,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The department could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit department" : "Department details"}
        description="Departments group employees and appear across reports and forms."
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
              id={fieldId("name")}
              label="Department Name"
              value={state.name}
              onValueChange={(value) => update("name", value)}
              placeholder="e.g. Human Resources"
              required
              autoComplete="off"
              error={errors.name}
            />
            <InputField
              id={fieldId("code")}
              label="Department Code"
              value={state.code}
              onValueChange={(value) => update("code", value.toUpperCase())}
              placeholder="e.g. HR"
              required
              autoComplete="off"
              maxLength={12}
              error={errors.code}
              hint="Printed on internal documents."
            />
          </FormSection>

          <FormSection title="Details" columns={2}>
            <SelectField
              id={fieldId("status")}
              label="Status"
              value={state.status}
              onValueChange={(value) => update("status", value as RecordStatus)}
              options={RECORD_STATUSES.map((status) => ({ label: status, value: status }))}
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}