"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField, TextareaField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useAssignableAssets, useEmployees } from "@/hooks/use-references"
import { ASSET_CONDITIONS } from "@/lib/constants"
import { todayIso } from "@/lib/format"
import type {
  Asset,
  AssetAssignment,
  AssetAssignmentInput,
  AssetCondition,
  AssetReturnInput,
} from "@/types"

interface AssignFormState {
  employeeId: string
  assetId: string
  assignedDate: string
  condition: AssetCondition
  remarks: string
}

function toState(asset?: Asset, condition?: AssetCondition): AssignFormState {
  return {
    employeeId: "",
    assetId: asset?.id ?? "",
    assignedDate: todayIso(),
    condition: condition ?? "Excellent",
    remarks: "",
  }
}

export function AssignAssetForm({
  asset,
  defaultEmployeeId,
  onSubmit,
  onCancel,
}: {
  asset?: Asset
  defaultEmployeeId?: string
  onSubmit: (input: AssetAssignmentInput) => Promise<void>
  onCancel?: () => void
}) {
  const assets = useAssignableAssets()
  const employees = useEmployees()
  const [state, setState] = React.useState<AssignFormState>(() => ({
    ...toState(asset),
    employeeId: defaultEmployeeId ?? "",
  }))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof AssignFormState>(key: K, value: AssignFormState[K]) => {
    setState((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  // Condition defaults to whatever the asset record says today.
  function handleAssetChange(assetId: string) {
    setState((current) => ({
      ...current,
      assetId,
      condition: assets.byId.get(assetId)?.condition ?? current.condition,
    }))
    setErrors((current) => ({ ...current, assetId: "" }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!state.employeeId) {
      nextErrors.employeeId = "Choose the employee receiving this asset."
    }
    if (!state.assetId) {
      nextErrors.assetId = "Choose an available asset."
    }
    if (!state.assignedDate) {
      nextErrors.assignedDate = "Handover date is required."
    }
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        assetId: state.assetId,
        employeeId: state.employeeId,
        assignedDate: state.assignedDate,
        condition: state.condition,
        remarks: state.remarks.trim() || undefined,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The asset could not be assigned.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title="Assign asset"
        description="Issuing an asset marks it as assigned and links it to the employee."
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onCancel ? (
              <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Assigning…" : "Confirm assignment"}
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

        <FormSection title="Handover" columns={2}>
          <SelectField
            id="assign-asset"
            label="Asset"
            value={state.assetId}
            onValueChange={handleAssetChange}
            options={assets.options}
            placeholder="Select an available asset"
            required
            error={errors.assetId}
            hint="Only available assets can be issued."
            popupClassName="w-[min(34rem,90vw)]"
            searchPlaceholder="Search by asset ID, type, brand, model or serial"
            emptyMessage="No available assets match your search."
          />
          <SelectField
            id="assign-employee"
            label="Employee"
            value={state.employeeId}
            onValueChange={(value) => update("employeeId", value)}
            options={employees.options}
            placeholder="Select an employee"
            required
            error={errors.employeeId}
          />
          <InputField
            id="assign-date"
            label="Handover Date"
            type="date"
            value={state.assignedDate}
            onValueChange={(value) => update("assignedDate", value)}
            required
            error={errors.assignedDate}
          />
          <SelectField
            id="assign-condition"
            label="Condition at Handover"
            value={state.condition}
            onValueChange={(value) => update("condition", value as AssetCondition)}
            options={ASSET_CONDITIONS.map((condition) => ({
              label: condition,
              value: condition,
            }))}
            required
            hint="Recorded so damage is traceable later."
          />
          <TextareaField
            id="assign-remarks"
            label="Remarks"
            value={state.remarks}
            onValueChange={(value) => update("remarks", value)}
            placeholder="Accessories handed over, e.g. charger, mouse."
            rows={3}
            className="sm:col-span-2"
          />
        </FormSection>
      </FormCard>
    </form>
  )
}

export function EditAssignmentForm({
  assignment,
  onSubmit,
  onCancel,
}: {
  assignment: AssetAssignment
  onSubmit: (patch: {
    assignedDate: string
    condition: AssetCondition
    remarks: string
  }) => Promise<void>
  onCancel?: () => void
}) {
  const [state, setState] = React.useState({
    assignedDate: assignment.assignedDate,
    condition: assignment.condition,
    remarks: assignment.remarks ?? "",
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!state.assignedDate) {
      nextErrors.assignedDate = "Handover date is required."
    }
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        assignedDate: state.assignedDate,
        condition: state.condition,
        remarks: state.remarks,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The assignment could not be updated.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title="Edit assignment"
        description="Correct the handover date, recorded condition or remarks. The employee stays the same."
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onCancel ? (
              <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save changes"}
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

        <FormSection title="Handover details" columns={2}>
          <InputField
            id="edit-assign-date"
            label="Handover Date"
            type="date"
            value={state.assignedDate}
            onValueChange={(value) => {
              setState((current) => ({ ...current, assignedDate: value }))
              setErrors((current) => ({ ...current, assignedDate: "" }))
            }}
            required
            error={errors.assignedDate}
          />
          <SelectField
            id="edit-assign-condition"
            label="Condition at Handover"
            value={state.condition}
            onValueChange={(value) =>
              setState((current) => ({ ...current, condition: value as AssetCondition }))
            }
            options={ASSET_CONDITIONS.map((condition) => ({
              label: condition,
              value: condition,
            }))}
            required
          />
          <TextareaField
            id="edit-assign-remarks"
            label="Remarks"
            value={state.remarks}
            onValueChange={(value) => setState((current) => ({ ...current, remarks: value }))}
            placeholder="Anything worth recording about this handover."
            rows={3}
            className="sm:col-span-2"
          />
        </FormSection>
      </FormCard>
    </form>
  )
}

interface ReturnFormState {
  returnedDate: string
  returnCondition: AssetCondition
  missingAccessories: string
  returnRemarks: string
}

export function ReturnAssetForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial: { condition: AssetCondition }
  onSubmit: (input: AssetReturnInput) => Promise<void>
  onCancel?: () => void
}) {
  const [state, setState] = React.useState<ReturnFormState>({
    returnedDate: todayIso(),
    returnCondition: initial.condition,
    missingAccessories: "",
    returnRemarks: "",
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const update = <K extends keyof ReturnFormState>(key: K, value: ReturnFormState[K]) => {
    setState((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!state.returnedDate) {
      nextErrors.returnedDate = "Return date is required."
    }
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        returnedDate: state.returnedDate,
        returnCondition: state.returnCondition,
        missingAccessories: state.missingAccessories.trim() || null,
        returnRemarks: state.returnRemarks.trim() || null,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The asset could not be returned.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title="Record return"
        description="Confirm what came back and in which condition. The assignment history is kept."
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onCancel ? (
              <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Confirm return"}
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

        <FormSection title="Return details" columns={2}>
          <InputField
            id="return-date"
            label="Return Date"
            type="date"
            value={state.returnedDate}
            onValueChange={(value) => update("returnedDate", value)}
            required
            error={errors.returnedDate}
          />
          <SelectField
            id="return-condition"
            label="Condition on Return"
            value={state.returnCondition}
            onValueChange={(value) => update("returnCondition", value as AssetCondition)}
            options={ASSET_CONDITIONS.map((condition) => ({
              label: condition,
              value: condition,
            }))}
            required
          />
          <InputField
            id="return-accessories"
            label="Missing Accessories"
            value={state.missingAccessories}
            onValueChange={(value) => update("missingAccessories", value)}
            placeholder="e.g. Charger, Mouse"
            autoComplete="off"
            hint="Leave blank if everything came back."
            className="sm:col-span-2"
          />
          <TextareaField
            id="return-remarks"
            label="Remarks"
            value={state.returnRemarks}
            onValueChange={(value) => update("returnRemarks", value)}
            placeholder="Damage notes or anything worth recording."
            rows={3}
            className="sm:col-span-2"
          />
        </FormSection>
      </FormCard>
    </form>
  )
}