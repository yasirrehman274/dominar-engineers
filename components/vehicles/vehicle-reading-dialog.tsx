"use client"

import * as React from "react"

import { InputField, TextareaField } from "@/components/shared/input-field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { CURRENT_USER } from "@/lib/constants"
import { formatNumber, todayIso } from "@/lib/format"
import type { Vehicle, VehicleReading, VehicleReadingInput } from "@/types"

/**
 * Records one daily odometer reading for a vehicle. The previous reading
 * defaults to the latest recorded value and the distance is derived.
 */
export function VehicleReadingDialog({
  vehicle,
  latestReading,
  open,
  onOpenChange,
  onSubmit,
}: {
  vehicle: Vehicle | null
  latestReading: VehicleReading | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: Omit<VehicleReadingInput, "vehicleId">) => Promise<void>
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Record Meter Reading</SheetTitle>
          <SheetDescription>
            Add the odometer reading for a day. Only one reading is allowed per vehicle per day.
          </SheetDescription>
        </SheetHeader>

        {vehicle ? (
          <ReadingForm
            vehicle={vehicle}
            latestReading={latestReading}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

/** Mounted only while the sheet is open, so its state starts clean each time. */
function ReadingForm({
  vehicle,
  latestReading,
  onSubmit,
  onCancel,
}: {
  vehicle: Vehicle
  latestReading: VehicleReading | null
  onSubmit: (input: Omit<VehicleReadingInput, "vehicleId">) => Promise<void>
  onCancel: () => void
}) {
  const [date, setDate] = React.useState(todayIso())
  const [previousReading, setPreviousReading] = React.useState(
    String(latestReading?.currentReading ?? 0)
  )
  const [currentReading, setCurrentReading] = React.useState("")
  const [recordedBy, setRecordedBy] = React.useState<string>(CURRENT_USER.name)
  const [notes, setNotes] = React.useState("")
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const previousValue = Number(previousReading)
  const currentValue = Number(currentReading)
  const hasDistance =
    previousReading.trim() !== "" &&
    currentReading.trim() !== "" &&
    Number.isFinite(previousValue) &&
    Number.isFinite(currentValue) &&
    currentValue >= previousValue
  const distance = hasDistance ? currentValue - previousValue : null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!date) {
      nextErrors.date = "Reading date is required."
    }
    if (previousReading.trim() === "" || !Number.isFinite(previousValue) || previousValue < 0) {
      nextErrors.previousReading = "Previous reading must be zero or greater."
    }
    if (currentReading.trim() === "" || !Number.isFinite(currentValue) || currentValue < 0) {
      nextErrors.currentReading = "Current reading must be zero or greater."
    }
    if (!nextErrors.previousReading && !nextErrors.currentReading && currentValue < previousValue) {
      nextErrors.currentReading = "Current reading cannot be less than the previous reading."
    }
    if (!recordedBy.trim()) {
      nextErrors.recordedBy = "Recorded by is required."
    }
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        date,
        previousReading: previousValue,
        currentReading: currentValue,
        recordedBy: recordedBy.trim(),
        notes: notes.trim() || null,
      })
      onCancel()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The reading could not be saved.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Vehicle</span>
          <span className="font-medium">{vehicle.name}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Registration</span>
          <span className="font-mono text-xs font-medium">{vehicle.registrationNumber}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Last recorded</span>
          <span className="font-medium tabular-nums">
            {latestReading
              ? `${formatNumber(latestReading.currentReading)} km (${latestReading.date})`
              : "No readings yet"}
          </span>
        </div>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <InputField
        id="vehicle-reading-date"
        label="Date"
        type="date"
        value={date}
        onValueChange={(value) => {
          setDate(value)
          setErrors((current) => ({ ...current, date: "" }))
        }}
        required
        error={errors.date}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="vehicle-reading-previous"
          label="Previous Reading (km)"
          type="number"
          value={previousReading}
          onValueChange={(value) => {
            setPreviousReading(value)
            setErrors((current) => ({ ...current, previousReading: "" }))
          }}
          min={0}
          required
          error={errors.previousReading}
        />
        <InputField
          id="vehicle-reading-current"
          label="Current Reading (km)"
          type="number"
          value={currentReading}
          onValueChange={(value) => {
            setCurrentReading(value)
            setErrors((current) => ({ ...current, currentReading: "" }))
          }}
          min={0}
          required
          error={errors.currentReading}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2 text-sm">
        <span className="text-muted-foreground">Distance travelled</span>
        <span className="font-medium tabular-nums">
          {distance === null ? "—" : `${formatNumber(distance)} km`}
        </span>
      </div>

      <InputField
        id="vehicle-reading-recorded-by"
        label="Recorded By"
        value={recordedBy}
        onValueChange={(value) => {
          setRecordedBy(value)
          setErrors((current) => ({ ...current, recordedBy: "" }))
        }}
        required
        autoComplete="off"
        error={errors.recordedBy}
      />
      <TextareaField
        id="vehicle-reading-notes"
        label="Notes"
        value={notes}
        onValueChange={setNotes}
        placeholder="Optional trip or condition notes."
        rows={3}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Record Reading"}
        </Button>
      </div>
    </form>
  )
}
