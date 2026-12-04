"use client"

import * as React from "react"

import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField, TextareaField } from "@/components/shared/input-field"
import { SelectField } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { useAssets, useEmployees, useNetworkDeviceTypes } from "@/hooks/use-references"
import {
  DEVICE_OWNERSHIPS,
  NETWORK_ACCESS_VALUES,
  RECORD_STATUSES,
} from "@/lib/constants"
import { isValidIpv4, normalizeMacAddress } from "@/services/network.service"
import type {
  DeviceOwnership,
  NetworkAccess,
  NetworkDevice,
  NetworkDeviceInput,
  RecordStatus,
} from "@/types"

interface NetworkDeviceFormState {
  deviceName: string
  deviceTypeId: string
  ownership: DeviceOwnership
  employeeId: string
  assetId: string
  macAddress: string
  ipAddress: string
  hostname: string
  networkName: string
  status: RecordStatus
  networkAccess: NetworkAccess
  notes: string
}

function toState(device?: NetworkDevice): NetworkDeviceFormState {
  return {
    deviceName: device?.deviceName ?? "",
    deviceTypeId: device?.deviceTypeId ?? "",
    ownership: device?.ownership ?? "Company",
    employeeId: device?.employeeId ?? "",
    assetId: device?.assetId ?? "",
    macAddress: device?.macAddress ?? "",
    ipAddress: device?.ipAddress ?? "",
    hostname: device?.hostname ?? "",
    networkName: device?.networkName ?? "",
    status: device?.status ?? "Active",
    networkAccess: device?.networkAccess ?? "Allowed",
    notes: device?.notes ?? "",
  }
}

function validate(state: NetworkDeviceFormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.deviceName.trim()) {
    errors.deviceName = "Device name is required."
  }
  if (!state.deviceTypeId) {
    errors.deviceTypeId = "Device type is required."
  }
  if (!normalizeMacAddress(state.macAddress)) {
    errors.macAddress = "Enter a valid MAC address (e.g. AA:BB:CC:DD:EE:FF)."
  }
  if (state.ipAddress.trim() && !isValidIpv4(state.ipAddress)) {
    errors.ipAddress = "Enter a valid IPv4 address (e.g. 192.168.1.20)."
  }
  if (state.ownership === "Personal" && !state.employeeId) {
    errors.employeeId = "A personal device must be linked to an employee."
  }
  return errors
}

export function NetworkDeviceForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save device",
}: {
  initial?: NetworkDevice
  onSubmit: (input: NetworkDeviceInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [state, setState] = React.useState<NetworkDeviceFormState>(() => toState(initial))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const { items: deviceTypes } = useNetworkDeviceTypes()
  const employees = useEmployees()
  const assets = useAssets()

  // Only active types are offered; when editing, keep the current (possibly
  // deactivated) type visible so an existing device is never silently changed.
  const deviceTypeOptions = React.useMemo(() => {
    const active = deviceTypes.filter((type) => type.status === "Active")
    const options = active.map((type) => ({ label: type.name, value: type.id }))
    if (initial && !active.some((type) => type.id === initial.deviceTypeId)) {
      const current = deviceTypes.find((type) => type.id === initial.deviceTypeId)
      if (current) {
        options.unshift({ label: `${current.name} (inactive)`, value: current.id })
      }
    }
    return options
  }, [deviceTypes, initial])

  const defaultDeviceType =
    initial?.deviceTypeId ??
    deviceTypes.find((type) => type.status === "Active")?.id ??
    ""
  const deviceTypeId = state.deviceTypeId || defaultDeviceType

  const employeeOptions = React.useMemo(
    () => [{ label: "Unassigned", value: "" }, ...employees.options],
    [employees.options]
  )

  const assetOptions = React.useMemo(
    () => [{ label: "None", value: "" }, ...assets.options],
    [assets.options]
  )

  const update = <K extends keyof NetworkDeviceFormState>(
    key: K,
    value: NetworkDeviceFormState[K]
  ) => {
    setState((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  function handleOwnershipChange(ownership: DeviceOwnership) {
    setState((current) => ({
      ...current,
      ownership,
      // A personal device is never tied to a company asset.
      assetId: ownership === "Company" ? current.assetId : "",
    }))
    setErrors((current) => ({ ...current, ownership: "", assetId: "" }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate({ ...state, deviceTypeId })
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        deviceName: state.deviceName.trim(),
        deviceTypeId,
        ownership: state.ownership,
        employeeId: state.employeeId || null,
        assetId: state.ownership === "Company" ? state.assetId || null : null,
        macAddress: normalizeMacAddress(state.macAddress),
        ipAddress: state.ipAddress.trim() || null,
        hostname: state.hostname.trim() || null,
        networkName: state.networkName.trim() || null,
        status: state.status,
        networkAccess: state.networkAccess,
        notes: state.notes.trim() || null,
      })
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "The network device could not be saved."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormCard
        title={initial ? "Edit network device" : "Device details"}
        description="The MAC address is stored in the registry as the device's network identity. A personal device must be linked to an employee; a company device may also be linked to an asset."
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
          <FormSection title="Device" columns={2}>
            <InputField
              id="network-device-name"
              label="Device Name"
              value={state.deviceName}
              onValueChange={(value) => update("deviceName", value)}
              placeholder="e.g. Ali Laptop"
              required
              autoComplete="off"
              error={errors.deviceName}
            />
            <SelectField
              id="network-device-type"
              label="Device Type"
              value={deviceTypeId}
              onValueChange={(value) => update("deviceTypeId", value)}
              options={deviceTypeOptions}
              required
              hint="Managed in Settings → Network Device Types."
            />
            <SelectField
              id="network-device-ownership"
              label="Ownership"
              value={state.ownership}
              onValueChange={(value) => handleOwnershipChange(value as DeviceOwnership)}
              options={DEVICE_OWNERSHIPS.map((ownership) => ({
                label: ownership,
                value: ownership,
              }))}
              required
            />
            <SelectField
              id="network-device-employee"
              label="Employee"
              value={state.employeeId}
              onValueChange={(value) => update("employeeId", value)}
              options={employeeOptions}
              required={state.ownership === "Personal"}
              error={errors.employeeId}
              hint={
                state.ownership === "Personal"
                  ? "Required for personal devices."
                  : "Optional for company devices."
              }
            />
            {state.ownership === "Company" ? (
              <SelectField
                id="network-device-asset"
                label="Company Asset"
                value={state.assetId}
                onValueChange={(value) => update("assetId", value)}
                options={assetOptions}
                className="sm:col-span-2"
                hint="Links this registry entry to an existing asset without duplicating it."
              />
            ) : null}
          </FormSection>

          <FormSection title="Network" columns={2}>
            <InputField
              id="network-device-mac"
              label="MAC Address"
              value={state.macAddress}
              onValueChange={(value) => update("macAddress", value)}
              placeholder="AA:BB:CC:DD:EE:FF"
              required
              autoComplete="off"
              className="font-mono"
              error={errors.macAddress}
              hint="Accepts AA:BB:CC:DD:EE:FF, dashes or plain hex. Saved in the standard format."
            />
            <InputField
              id="network-device-ip"
              label="IP Address"
              value={state.ipAddress}
              onValueChange={(value) => update("ipAddress", value)}
              placeholder="e.g. 192.168.1.20"
              autoComplete="off"
              className="font-mono"
              error={errors.ipAddress}
              hint="Optional. IPv4 only."
            />
            <InputField
              id="network-device-hostname"
              label="Hostname"
              value={state.hostname}
              onValueChange={(value) => update("hostname", value)}
              placeholder="e.g. DE-LAP-014"
              autoComplete="off"
            />
            <InputField
              id="network-device-network"
              label="Network Name / SSID"
              value={state.networkName}
              onValueChange={(value) => update("networkName", value)}
              placeholder="e.g. DE-Office"
              autoComplete="off"
            />
          </FormSection>

          <FormSection title="Access and status" columns={2}>
            <SelectField
              id="network-device-access"
              label="Network Access"
              value={state.networkAccess}
              onValueChange={(value) => update("networkAccess", value as NetworkAccess)}
              options={NETWORK_ACCESS_VALUES.map((access) => ({ label: access, value: access }))}
              required
              hint="Authorization record only — this app does not control the router."
            />
            <SelectField
              id="network-device-status"
              label="Status"
              value={state.status}
              onValueChange={(value) => update("status", value as RecordStatus)}
              options={RECORD_STATUSES.map((status) => ({ label: status, value: status }))}
              required
              hint="Registration status, not a live connection."
            />
            <TextareaField
              id="network-device-notes"
              label="Notes"
              value={state.notes}
              onValueChange={(value) => update("notes", value)}
              placeholder="Where the device is used, who installed it, renewal notes."
              rows={3}
              className="sm:col-span-2"
            />
          </FormSection>
        </div>
      </FormCard>
    </form>
  )
}