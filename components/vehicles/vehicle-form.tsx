"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { Button } from "@/components/ui/button"
import type { Vehicle, VehicleInput } from "@/types"

interface VehicleFormState {
  name: string
  registrationNumber: string
  keyNumber: string
}

function toState(vehicle?: Vehicle): VehicleFormState {
  return {
    name: vehicle?.name ?? "",
    registrationNumber: vehicle?.registrationNumber ?? "",
    keyNumber: vehicle?.keyNumber ?? "",
  }
}

function validate(state: VehicleFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.name.trim()) {
    errors.name = "Vehicle name is required."
  }
  if (!state.registrationNumber.trim()) {
    errors.registrationNumber = "Registration number is required."
  }
  if (!state.keyNumber.trim()) {
    errors.keyNumber = "Key number is required."
  }
  return errors
}

export function VehicleForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save vehicle",
}: {
  initial?: Vehicle
  onSubmit: (input: VehicleInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [state, setState] = React.useState<VehicleFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof VehicleFormState>(
    key: K,
    value: VehicleFormState[K]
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
        registrationNumber: state.registrationNumber.trim(),
        keyNumber: state.keyNumber.trim(),
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The vehicle could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit vehicle" : "Vehicle details"}
        description="The vehicle ID is generated automatically. The registration number must be unique across the register."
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

        <FormSection title="Vehicle" columns={2}>
          <InputField
            id="vehicle-name"
            label="Vehicle Name"
            value={state.name}
            onValueChange={(value) => update("name", value)}
            placeholder="e.g. Alto"
            required
            autoComplete="off"
            error={errors.name}
          />
          <InputField
            id="vehicle-registration"
            label="Registration Number"
            value={state.registrationNumber}
            onValueChange={(value) => update("registrationNumber", value)}
            placeholder="e.g. ARL 978"
            required
            autoComplete="off"
            className="font-mono"
            error={errors.registrationNumber}
            hint="Stored in uppercase; spaces are normalised."
          />
          <InputField
            id="vehicle-key"
            label="Key Number"
            value={state.keyNumber}
            onValueChange={(value) => update("keyNumber", value)}
            placeholder="e.g. 50207"
            required
            autoComplete="off"
            error={errors.keyNumber}
            hint="Key tag or key number shown in the vehicle register."
          />
        </FormSection>
      </FormCard>
    </form>
  )
}
