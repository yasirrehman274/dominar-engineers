import { todayIso } from "@/lib/format"

/** Quick ranges offered by every report date filter. */
export type DateRangePreset =
  | "all"
  | "today"
  | "yesterday"
  | "week"
  | "month"
  | "custom"

/** Inclusive ISO date bounds. Empty string means "no bound". */
export interface DateRange {
  from: string
  to: string
}

export const DEFAULT_DATE_RANGE: DateRange = { from: "", to: "" }

export const DATE_RANGE_OPTIONS: { label: string; value: DateRangePreset }[] = [
  { label: "All dates", value: "all" },
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This week", value: "week" },
  { label: "This month", value: "month" },
  { label: "Custom range", value: "custom" },
]

function shiftDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

/** Resolves a preset (plus a custom range) into concrete inclusive bounds. */
export function resolveDateRange(
  preset: DateRangePreset,
  custom: DateRange = DEFAULT_DATE_RANGE
): DateRange {
  const today = todayIso()
  switch (preset) {
    case "today":
      return { from: today, to: today }
    case "yesterday": {
      const yesterday = shiftDays(today, -1)
      return { from: yesterday, to: yesterday }
    }
    case "week": {
      const date = new Date(`${today}T00:00:00`)
      const weekday = (date.getDay() + 6) % 7 // Monday = 0
      return { from: shiftDays(today, -weekday), to: today }
    }
    case "month":
      return { from: `${today.slice(0, 7)}-01`, to: today }
    case "custom":
      return custom
    case "all":
    default:
      return DEFAULT_DATE_RANGE
  }
}

/** True when the value's calendar day falls inside the range. */
export function isWithinDateRange(
  value: string | null | undefined,
  range: DateRange
): boolean {
  if (!range.from && !range.to) {
    return true
  }
  if (!value) {
    return false
  }
  const day = value.slice(0, 10)
  if (range.from && day < range.from) {
    return false
  }
  if (range.to && day > range.to) {
    return false
  }
  return true
}