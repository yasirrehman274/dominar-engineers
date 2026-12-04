"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useDepartments, useDesignations } from "@/hooks/use-references"
import { EMPLOYEE_STATUSES } from "@/lib/constants"
import type { Employee, EmployeeInput, EmployeeStatus } from "@/types"

interface EmployeeFormState {
  employeeId: string
  name: string
  departmentId: string
  designationId: string
  contactNo: string
  status: EmployeeStatus
}

function toState(employee?: Employee): EmployeeFormState {
  if (!employee) {
    return {
      employeeId: "",
      name: "",
      departmentId: "",
      designationId: "",
      contactNo: "",
      status: "Active",
    }
  }
  return {
    employeeId: employee.employeeId,
    name: employee.name,
    departmentId: employee.departmentId,
    designationId: employee.designationId,
    contactNo: employee.contactNo ?? "",
    status: employee.status,
  }
}

/** Optional fields not part of the core form, kept verbatim when editing. */
function optionalFieldsOf(employee: Employee) {
  return {
    email: employee.email,
    cnic: employee.cnic,
    address: employee.address,
    joiningDate: employee.joiningDate,
    remarks: employee.remarks,
  }
}

function validate(state: EmployeeFormState): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!state.employeeId.trim()) {
    errors.employeeId = "Employee ID is required."
  }
  if (!state.name.trim()) {
    errors.name = "Full name is required."
  }
  if (!state.departmentId) {
    errors.departmentId = "Choose a department."
  }
  if (!state.designationId) {
    errors.designationId = "Choose a designation."
  }

  return errors
}

export function EmployeeForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save employee",
}: {
  initial?: Employee
  onSubmit: (input: EmployeeInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const departments = useDepartments()
  const allDesignations = useDesignations()

  const [state, setState] = React.useState<EmployeeFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const editing = initial !== undefined

  // Only designations of the chosen department stay selectable.
  const designationOptions = React.useMemo(() => {
    const list = state.departmentId
      ? allDesignations.items.filter(
          (designation) => designation.departmentId === state.departmentId
        )
      : allDesignations.items
    return list.map((designation) => ({
      label: designation.name,
      value: designation.id,
    }))
  }, [allDesignations.items, state.departmentId])

  const update = <K extends keyof EmployeeFormState>(key: K, value: EmployeeFormState[K]) => {
    setState((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  function handleDepartmentChange(departmentId: string) {
    setState((current) => {
      const stillValid = allDesignations.items.some(
        (designation) =>
          designation.id === current.designationId && designation.departmentId === departmentId
      )
      return {
        ...current,
        departmentId,
        designationId: stillValid ? current.designationId : "",
      }
    })
    setErrors((current) => ({ ...current, departmentId: "", designationId: "" }))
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
        ...(initial ? optionalFieldsOf(initial) : {}),
        employeeId: state.employeeId.trim(),
        name: state.name.trim(),
        departmentId: state.departmentId,
        designationId: state.designationId,
        contactNo: state.contactNo.trim() || null,
        status: state.status,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The employee could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={editing ? "Edit employee" : "Employee details"}
        description={
          editing
            ? "Change name, placement or status. The EMP ID comes from the original company record and is not editable."
            : "The EMP ID is printed on ID cards and asset records and is kept exactly as entered."
        }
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
              id="employee-id"
              label="Employee ID"
              value={state.employeeId}
              onValueChange={(value) => update("employeeId", value)}
              placeholder="e.g. 101"
              required
              readOnly={editing}
              autoComplete="off"
              error={errors.employeeId}
              hint={
                editing
                  ? "Kept from the original company record."
                  : "Repeated EMP IDs are allowed across departments."
              }
            />
            <InputField
              id="employee-name"
              label="Full Name"
              value={state.name}
              onValueChange={(value) => update("name", value)}
              placeholder="e.g. Ayesha Khan"
              required
              autoComplete="off"
              error={errors.name}
            />
          </FormSection>

          <FormSection title="Placement" columns={2}>
            <SelectField
              id="employee-department"
              label="Department"
              value={state.departmentId}
              onValueChange={handleDepartmentChange}
              options={departments.options}
              placeholder="Select a department"
              required
              error={errors.departmentId}
            />
            <SelectField
              id="employee-designation"
              label="Designation"
              value={state.designationId}
              onValueChange={(value) => update("designationId", value)}
              options={designationOptions}
              placeholder={
                state.departmentId ? "Select a designation" : "Choose a department first"
              }
              required
              error={errors.designationId}
            />
          </FormSection>

          <FormSection title="Contact and status" columns={2}>
            <InputField
              id="employee-contact"
              label="Contact No."
              value={state.contactNo}
              onValueChange={(value) => update("contactNo", value)}
              placeholder="0300 1234567"
              autoComplete="off"
              error={errors.contactNo}
              hint="Optional."
            />
            <SelectField
              id="employee-status"
              label="Status"
              value={state.status}
              onValueChange={(value) => update("status", value as EmployeeStatus)}
              options={EMPLOYEE_STATUSES.map((status) => ({ label: status, value: status }))}
              required
              hint="Inactive employees stay in the directory."
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}