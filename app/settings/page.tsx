"use client"

import * as React from "react"
import Link from "next/link"
import { BoxesIcon, DatabaseIcon, InfoIcon, PaletteIcon, RouterIcon, Settings2Icon } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { FormCard, FormSection } from "@/components/shared/form-layout"
import { InputField } from "@/components/shared/input-field"
import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import {
  getSettings,
  resetAllData,
  resetSettings,
  updateSettings,
} from "@/services/settings.service"
import { APP_BRAND, CURRENT_USER, STORAGE_KEYS } from "@/lib/constants"
import type { CompanySettings, CompanySettingsInput } from "@/types"

/** Derives a 2–4 letter mark from the company name, e.g. "Dominar Engineers" → "DE". */
function deriveShortName(companyName: string): string {
  const words = companyName.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return "DE"
  }
  const mark =
    words.length === 1
      ? words[0].slice(0, 2).toUpperCase()
      : words.map((word) => word[0]).join("").slice(0, 4).toUpperCase()
  return mark || "DE"
}

function toInput(settings: CompanySettings): CompanySettingsInput {
  return {
    companyName: settings.companyName,
    subtitle: settings.subtitle,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    employeeIdPrefix: settings.employeeIdPrefix,
    assetIdPrefix: settings.assetIdPrefix,
    currency: settings.currency,
  }
}

function validate(input: CompanySettingsInput): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!input.companyName.trim()) {
    errors.companyName = "Company name is required."
  }
  if (!input.employeeIdPrefix.trim()) {
    errors.employeeIdPrefix = "Employee ID prefix is required."
  }
  if (!input.assetIdPrefix.trim()) {
    errors.assetIdPrefix = "Asset ID prefix is required."
  }
  return errors
}

export default function SettingsPage() {
  const { data, loading, error, refresh } = useQuery(getSettings, {
    storageKey: STORAGE_KEYS.settings,
  })

  const [overrides, setOverrides] = React.useState<Partial<CompanySettingsInput>>({})
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [confirmReset, setConfirmReset] = React.useState(false)
  const [confirmWipe, setConfirmWipe] = React.useState(false)

  const state: CompanySettingsInput | null = React.useMemo(() => {
    if (!data) {
      return null
    }
    return { ...toInput(data), ...overrides }
  }, [data, overrides])

  const update = <K extends keyof CompanySettingsInput>(key: K, value: CompanySettingsInput[K]) => {
    setOverrides((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!state) {
      return
    }
    const nextErrors = validate(state)
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSaving(true)
    try {
      await updateSettings({
        ...state,
        shortName: deriveShortName(state.companyName),
      })
      setOverrides({})
      await refresh()
      toast.success("Settings saved.")
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Settings could not be saved.")
    } finally {
      setSaving(false)
    }
  }

  async function handleResetDefaults() {
    await resetSettings()
    setOverrides({})
    toast.success("Company profile restored to defaults.")
    await refresh()
  }

  async function handleWipeData() {
    await resetAllData()
    setOverrides({})
    toast.success("All local records reset to the seeded demo data.")
    await refresh()
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (loading || !state) {
    return (
      <>
        <PageHeader title="Settings" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Company profile, printed ID formats and local data management."
      />

      <form onSubmit={handleSave} className="flex flex-col gap-4" noValidate>
        <FormCard
          title="Company Profile"
          description="Shown in the sidebar, on reports and in exported documents."
          footer={
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmReset(true)}
                disabled={saving}
              >
                Restore defaults
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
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
                id="settings-company"
                label="Company Name"
                value={state.companyName}
                onValueChange={(value) => update("companyName", value)}
                required
                autoComplete="off"
                error={errors.companyName}
                hint={`Short mark: ${deriveShortName(state.companyName)}`}
              />
              <InputField
                id="settings-subtitle"
                label="Subtitle"
                value={state.subtitle}
                onValueChange={(value) => update("subtitle", value)}
                placeholder="Management System"
                autoComplete="off"
              />
              <InputField
                id="settings-email"
                label="Email"
                type="email"
                value={state.email}
                onValueChange={(value) => update("email", value)}
                autoComplete="off"
              />
              <InputField
                id="settings-phone"
                label="Phone"
                value={state.phone}
                onValueChange={(value) => update("phone", value)}
                autoComplete="off"
              />
              <InputField
                id="settings-address"
                label="Address"
                value={state.address}
                onValueChange={(value) => update("address", value)}
                autoComplete="off"
                className="sm:col-span-2"
              />
            </FormSection>
          </div>
        </FormCard>

        <FormCard
          title="ID Prefixes"
          description="Used as the reference format when an admin types a new printed ID."
          footer={
            <div className="flex w-full justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          }
        >
          <FormSection title="Reference formats" columns={3}>
            <InputField
              id="settings-employee-prefix"
              label="Employee ID Prefix"
              value={state.employeeIdPrefix}
              onValueChange={(value) => update("employeeIdPrefix", value.toUpperCase())}
              required
              autoComplete="off"
              maxLength={16}
              error={errors.employeeIdPrefix}
              hint="Example: DE-EMP"
            />
            <InputField
              id="settings-asset-prefix"
              label="Asset ID Prefix"
              value={state.assetIdPrefix}
              onValueChange={(value) => update("assetIdPrefix", value.toUpperCase())}
              required
              autoComplete="off"
              maxLength={16}
              error={errors.assetIdPrefix}
              hint="Example: DE-LAP"
            />
            <InputField
              id="settings-currency"
              label="Currency"
              value={state.currency}
              onValueChange={(value) => update("currency", value.toUpperCase())}
              autoComplete="off"
              maxLength={6}
              hint="Displayed next to asset prices."
            />
          </FormSection>
        </FormCard>
      </form>

      <FormCard
        title="Asset Types"
        description="Manage the types available when registering assets."
      >
        <div className="flex items-start gap-3 rounded-lg border p-4">
          <BoxesIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-sm font-medium">Asset Types</p>
            <p className="text-xs text-muted-foreground">
              Add, rename, deactivate or reactivate asset types. Deactivating hides a type from
              new assets while existing assets keep it.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/settings/asset-types" />}
          >
            Manage
          </Button>
        </div>
      </FormCard>

      <FormCard
        title="Network Device Types"
        description="Manage the types available when registering network devices."
      >
        <div className="flex items-start gap-3 rounded-lg border p-4">
          <RouterIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-sm font-medium">Network Device Types</p>
            <p className="text-xs text-muted-foreground">
              Add, rename, deactivate or reactivate network device types. Deactivating hides a
              type from new devices while existing devices keep it.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/settings/network-device-types" />}
          >
            Manage
          </Button>
        </div>
      </FormCard>

      <FormCard title="Data Management" description="Everything is stored in this browser only.">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-lg border p-4">
            <DatabaseIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="flex flex-1 flex-col gap-1">
              <p className="text-sm font-medium">Reset local records</p>
              <p className="text-xs text-muted-foreground">
                Removes every record you added or edited and restores the seeded demo data.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setConfirmWipe(true)}>
              Reset data
            </Button>
          </div>

          <div className="flex items-start gap-3 rounded-lg border p-4">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="flex flex-1 flex-col gap-1">
              <p className="text-sm font-medium">About this build</p>
              <p className="text-xs text-muted-foreground">
                {APP_BRAND.title} — {APP_BRAND.description} Signed in as{" "}
                {CURRENT_USER.name} ({CURRENT_USER.role}).
              </p>
            </div>
          </div>
        </div>
      </FormCard>

      <FormCard title="Appearance" description="Theme settings are handled by the top bar.">
        <div className="flex items-start gap-3 rounded-lg border p-4">
          <PaletteIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-sm font-medium">Light and dark mode</p>
            <p className="text-xs text-muted-foreground">
              Use the sun and moon buttons in the top bar to switch themes. Your choice is
              remembered by the browser.
            </p>
          </div>
          <Settings2Icon className="size-4 text-muted-foreground" />
        </div>
      </FormCard>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Restore default company profile?"
        description="Company name, contact details and ID prefixes return to their original values. Your records are untouched."
        confirmLabel="Restore defaults"
        onConfirm={handleResetDefaults}
      />

      <ConfirmDialog
        open={confirmWipe}
        onOpenChange={setConfirmWipe}
        title="Reset all local data?"
        description="Every department, designation, employee, asset, assignment, visitor and parcel you added will be replaced by the seeded demo data. This cannot be undone."
        confirmLabel="Reset data"
        onConfirm={handleWipeData}
      />
    </>
  )
}