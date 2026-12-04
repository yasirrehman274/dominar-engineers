"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { RECORD_STATUSES } from "@/lib/constants"
import type { AssetType, AssetTypeInput, RecordStatus } from "@/types"

interface AssetTypeFormState {
  name: string
  status: RecordStatus
}

function toState(assetType?: AssetType): AssetTypeFormState {
  return {
    name: assetType?.name ?? "",
    status: assetType?.status ?? "Active",
  }
}

function validate(state: AssetTypeFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.name.trim()) {
    errors.name = "Asset type name is required."
  }
  return errors
}

export function AssetTypeForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save asset type",
}: {
  initial?: AssetType
  onSubmit: (input: AssetTypeInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [state, setState] = React.useState<AssetTypeFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof AssetTypeFormState>(key: K, value: AssetTypeFormState[K]) => {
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
      setFormError(error instanceof Error ? error.message : "The asset type could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit asset type" : "Asset type details"}
        description="Asset types drive the options in the asset form, list filters and reports."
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
            id="asset-type-name"
            label="Asset Type Name"
            value={state.name}
            onValueChange={(value) => update("name", value)}
            placeholder="e.g. Scanner"
            required
            autoComplete="off"
            error={errors.name}
          />
          <SelectField
            id="asset-type-status"
            label="Status"
            value={state.status}
            onValueChange={(value) => update("status", value as RecordStatus)}
            options={RECORD_STATUSES.map((status) => ({ label: status, value: status }))}
            hint="Only active types appear for new assets."
          />
        </FormSection>
      </FormCard>
    </form>
  )
}