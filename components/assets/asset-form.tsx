"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField, TextareaField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useAssetTypes } from "@/hooks/use-references"
import {
  ASSET_CATEGORY_PREFIXES,
  ASSET_CONDITIONS,
  ASSET_PREFIX_FALLBACK,
  ASSET_STATUSES,
} from "@/lib/constants"
import type {
  Asset,
  AssetCategory,
  AssetCondition,
  AssetInput,
  AssetStatus,
} from "@/types"

interface AssetFormState {
  assetId: string
  category: AssetCategory
  brand: string
  model: string
  serialNumber: string
  purchaseDate: string
  purchasePrice: string
  warrantyExpiry: string
  condition: AssetCondition
  status: AssetStatus
  invoiceNumber: string
  remarks: string
}

function toState(asset?: Asset): AssetFormState {
  if (!asset) {
    return {
      assetId: "",
      category: "",
      brand: "",
      model: "",
      serialNumber: "",
      purchaseDate: "",
      purchasePrice: "",
      warrantyExpiry: "",
      condition: "Good",
      status: "Available",
      invoiceNumber: "",
      remarks: "",
    }
  }
  return {
    assetId: asset.assetId,
    category: asset.category,
    brand: asset.brand,
    model: asset.model,
    serialNumber: asset.serialNumber,
    purchaseDate: asset.purchaseDate ?? "",
    purchasePrice: asset.purchasePrice !== undefined ? String(asset.purchasePrice) : "",
    warrantyExpiry: asset.warrantyExpiry ?? "",
    condition: asset.condition,
    status: asset.status,
    invoiceNumber: asset.invoiceNumber ?? "",
    remarks: asset.remarks ?? "",
  }
}

/** Suggests the next printed ID for the chosen category, e.g. DE-LAP-031. */
function suggestAssetId(category: AssetCategory, existing: string[]): string {
  const prefix = `DE-${ASSET_CATEGORY_PREFIXES[category] ?? ASSET_PREFIX_FALLBACK}-`
  let highest = 0
  for (const assetId of existing) {
    if (!assetId.startsWith(prefix)) {
      continue
    }
    const suffix = Number.parseInt(assetId.slice(prefix.length), 10)
    if (Number.isFinite(suffix) && suffix > highest) {
      highest = suffix
    }
  }
  return `${prefix}${String(highest + 1).padStart(3, "0")}`
}

function validate(
  state: AssetFormState,
  existingAssetIds: string[],
  requireSerial: boolean
): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!state.assetId.trim()) {
    errors.assetId = "Asset ID is required."
  } else if (
    existingAssetIds.some(
      (assetId) => assetId.toLowerCase() === state.assetId.trim().toLowerCase()
    )
  ) {
    errors.assetId = "This Asset ID is already in use."
  }

  if (!state.category) {
    errors.category = "Asset type is required."
  }
  if (requireSerial && !state.serialNumber.trim()) {
    errors.serialNumber = "Serial number is required."
  }
  if (!state.condition) {
    errors.condition = "Condition is required."
  }
  if (!state.status) {
    errors.status = "Status is required."
  }

  if (state.purchasePrice.trim()) {
    const price = Number(state.purchasePrice)
    if (!Number.isFinite(price) || price < 0) {
      errors.purchasePrice = "Enter a valid amount."
    }
  }

  return errors
}

export function AssetForm({
  initial,
  existingAssetIds,
  onSubmit,
  onCancel,
  submitLabel = "Save asset",
}: {
  initial?: Asset
  /** Other asset IDs, used to suggest the next ID and to block duplicates. */
  existingAssetIds: string[]
  onSubmit: (input: AssetInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [state, setState] = React.useState<AssetFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const { items: assetTypes } = useAssetTypes()

  // Only active types are offered; when editing, keep the current (possibly
  // deactivated) type visible so an existing asset is never silently changed.
  const categoryOptions = React.useMemo(() => {
    const active = assetTypes.filter((type) => type.status === "Active")
    const options = active.map((type) => ({ label: type.name, value: type.name }))
    if (initial && !active.some((type) => type.name === initial.category)) {
      options.unshift({ label: `${initial.category} (inactive)`, value: initial.category })
    }
    return options
  }, [assetTypes, initial])

  // New assets default to the first active type without writing state in an
  // effect; existing assets always keep their stored category.
  const defaultCategory =
    initial?.category ?? assetTypes.find((type) => type.status === "Active")?.name ?? ""
  const category = state.category || defaultCategory

  const update = <K extends keyof AssetFormState>(key: K, value: AssetFormState[K]) => {
    setState((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  // Changing the type re-suggests the prefix for a brand new asset only.
  function handleCategoryChange(category: AssetCategory) {
    setState((current) => {
      if (initial) {
        return { ...current, category }
      }
      return {
        ...current,
        category,
        assetId: suggestAssetId(category, existingAssetIds),
      }
    })
    setErrors((current) => ({ ...current, category: "", assetId: "" }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate({ ...state, category }, existingAssetIds, !initial)
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        assetId: state.assetId.trim().toUpperCase(),
        category,
        brand: state.brand.trim(),
        model: state.model.trim(),
        serialNumber: state.serialNumber.trim(),
        purchaseDate: state.purchaseDate || undefined,
        purchasePrice: state.purchasePrice.trim() ? Number(state.purchasePrice) : undefined,
        warrantyExpiry: state.warrantyExpiry || undefined,
        condition: state.condition,
        status: state.status,
        invoiceNumber: state.invoiceNumber.trim() || undefined,
        remarks: state.remarks.trim() || undefined,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The asset could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit asset" : "Asset details"}
        description="Asset IDs are entered manually and must be unique. Only the Asset ID, type, serial number, condition and status are required."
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
          <FormSection title="Identification" columns={2}>
            <SelectField
              id="asset-category"
              label="Asset Type"
              value={category}
              onValueChange={(value) => handleCategoryChange(value as AssetCategory)}
              options={categoryOptions}
              required
              hint="Determines the suggested Asset ID prefix."
            />
            <InputField
              id="asset-id"
              label="Asset ID"
              value={state.assetId}
              onValueChange={(value) => update("assetId", value.toUpperCase())}
              placeholder="e.g. DE-LAP-031"
              required
              autoComplete="off"
              error={errors.assetId}
            />
            <InputField
              id="asset-brand"
              label="Brand"
              value={state.brand}
              onValueChange={(value) => update("brand", value)}
              placeholder="e.g. Dell"
              autoComplete="off"
              error={errors.brand}
            />
            <InputField
              id="asset-model"
              label="Model"
              value={state.model}
              onValueChange={(value) => update("model", value)}
              placeholder="e.g. Latitude 5450"
              autoComplete="off"
              error={errors.model}
            />
            <InputField
              id="asset-serial"
              label="Serial Number"
              value={state.serialNumber}
              onValueChange={(value) => update("serialNumber", value.toUpperCase())}
              placeholder="e.g. PF3ABC123456"
              required
              autoComplete="off"
              className="sm:col-span-2"
              error={errors.serialNumber}
            />
          </FormSection>

          <FormSection title="Purchase" columns={2}>
            <InputField
              id="asset-purchase-date"
              label="Purchase Date"
              type="date"
              value={state.purchaseDate}
              onValueChange={(value) => update("purchaseDate", value)}
            />
            <InputField
              id="asset-price"
              label="Purchase Price (PKR)"
              type="number"
              value={state.purchasePrice}
              onValueChange={(value) => update("purchasePrice", value)}
              placeholder="e.g. 185000"
              min={0}
              error={errors.purchasePrice}
            />
            <InputField
              id="asset-warranty"
              label="Warranty Expiry"
              type="date"
              value={state.warrantyExpiry}
              onValueChange={(value) => update("warrantyExpiry", value)}
            />
            <InputField
              id="asset-invoice"
              label="Invoice Number"
              value={state.invoiceNumber}
              onValueChange={(value) => update("invoiceNumber", value)}
              placeholder="e.g. INV-2026-114"
              autoComplete="off"
              hint="Optional supplier reference."
            />
          </FormSection>

          <FormSection title="Condition and status" columns={2}>
            <SelectField
              id="asset-condition"
              label="Condition"
              value={state.condition}
              onValueChange={(value) => update("condition", value as AssetCondition)}
              options={ASSET_CONDITIONS.map((condition) => ({
                label: condition,
                value: condition,
              }))}
              required
            />
            <SelectField
              id="asset-status"
              label="Status"
              value={state.status}
              onValueChange={(value) => update("status", value as AssetStatus)}
              options={ASSET_STATUSES.map((status) => ({ label: status, value: status }))}
              required
            />
            <TextareaField
              id="asset-remarks"
              label="Remarks"
              value={state.remarks}
              onValueChange={(value) => update("remarks", value)}
              placeholder="Accessories included, damage notes, warranty."
              rows={3}
              className="sm:col-span-2"
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}