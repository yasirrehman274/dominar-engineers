"use client"

import { FilterSelect } from "@/components/shared/select-field"
import { DATE_RANGE_OPTIONS, type DateRange, type DateRangePreset } from "@/lib/date-range"

/** Preset dropdown plus, for "Custom range", two native date inputs. */
export function DateRangeFilter({
  preset,
  onPresetChange,
  custom,
  onCustomChange,
}: {
  preset: DateRangePreset
  onPresetChange: (preset: DateRangePreset) => void
  custom: DateRange
  onCustomChange: (range: DateRange) => void
}) {
  return (
    <>
      <FilterSelect
        value={preset}
        onValueChange={(value) => onPresetChange(value as DateRangePreset)}
        ariaLabel="Filter by date range"
        options={DATE_RANGE_OPTIONS}
      />
      {preset === "custom" ? (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={custom.from}
            onChange={(event) => onCustomChange({ ...custom, from: event.target.value })}
            aria-label="Range start date"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-40"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="date"
            value={custom.to}
            onChange={(event) => onCustomChange({ ...custom, to: event.target.value })}
            aria-label="Range end date"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-40"
          />
        </div>
      ) : null}
    </>
  )
}