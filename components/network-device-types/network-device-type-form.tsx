"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { RECORD_STATUSES } from "@/lib/constants"
import type { NetworkDeviceType, NetworkDeviceTypeInput, RecordStatus } from "@/types"

interface NetworkDeviceTypeFormState {
  name: string
  status: RecordStatus
}

function toState(type?: NetworkDeviceType): NetworkDeviceTypeFormState {
  return {
    name: type?.name ?? "",
    status: type?.status ?? "Active",
  }
}

function validate(state: NetworkDeviceTypeFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.name.trim()) {
    errors.name = "Device type name is required."
  }
  return errors
}

export function NetworkDeviceTypeForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save device type",
}: {
  initial?: NetworkDeviceType
  onSubmit: (input: NetworkDeviceTypeInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [state, setState] = React.useState<NetworkDeviceTypeFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof NetworkDeviceTypeFormState>(
    key: K,
    value: NetworkDeviceTypeFormState[K]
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
      await onSubmit({ name: state.name.trim(), status: state.status })
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "The device type could not be saved."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit device type" : "Device type details"}
        description="Device types drive the options in the network device form and filters. Renaming a type keeps every device linked to it."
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

        <FormSection title="Details" columns={2}>
          <InputField
            id="network-device-type-name"
            label="Device Type Name"
            value={state.name}
            onValueChange={(value) => update("name", value)}
            placeholder="e.g. Access Point"
            required
            autoComplete="off"
            error={errors.name}
          />
          <SelectField
            id="network-device-type-status"
            label="Status"
            value={state.status}
            onValueChange={(value) => update("status", value as RecordStatus)}
            options={RECORD_STATUSES.map((status) => ({ label: status, value: status }))}
            hint="Only active types appear for new devices."
          />
        </FormSection>
      </FormCard>
    </form>
  )
}