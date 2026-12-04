const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
})

const TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
})

const MONTH_FORMAT = new Intl.DateTimeFormat("en-GB", { month: "short" })

const CURRENCY_FORMAT = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
})

const COMPACT_NUMBER_FORMAT = new Intl.NumberFormat("en-PK")

function toDate(value: string): Date | null {
  // `datetime-local` and ISO strings both parse correctly, plain dates are treated as UTC midnight.
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "—"
  }
  const date = toDate(value)
  return date ? DATE_FORMAT.format(date) : "—"
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return "—"
  }
  const date = toDate(value)
  return date ? DATE_TIME_FORMAT.format(date) : "—"
}

export function formatTime(value: string | null | undefined): string {
  if (!value) {
    return "—"
  }
  const date = toDate(value)
  return date ? TIME_FORMAT.format(date) : "—"
}

export function formatMonth(monthKey: string): string {
  const date = new Date(`${monthKey}-01T00:00:00`)
  return Number.isNaN(date.getTime()) ? monthKey : MONTH_FORMAT.format(date)
}

export function formatCurrency(value: number): string {
  return CURRENCY_FORMAT.format(value)
}

export function formatNumber(value: number): string {
  return COMPACT_NUMBER_FORMAT.format(value)
}

/** ISO date (YYYY-MM-DD) for the current day, used for "today" filters. */
export function todayIso(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

/** Current local time as a value a `datetime-local` input understands. */
export function nowForDateTimeInput(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 19)
}

export function isSameIsoDay(value: string | null, isoDay: string): boolean {
  if (!value) {
    return false
  }
  return value.slice(0, 10) === isoDay
}

export function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function greetingForTime(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) {
    return "Good Morning"
  }
  if (hour < 17) {
    return "Good Afternoon"
  }
  return "Good Evening"
}

export function yearsSince(isoDate: string): number {
  const start = toDate(isoDate)
  if (!start) {
    return 0
  }
  const diff = Date.now() - start.getTime()
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)))
}

export function includesIgnoreCase(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle.toLowerCase())
}

/**
 * Shortens a device/record name to `maxLength` visible characters, appending an
 * ellipsis when the value is cut. Shorter values are returned unchanged, so the
 * full original name always stays available in the underlying data.
 */
export function truncateText(value: string, maxLength = 30): string {
  if (value.length <= maxLength) {
    return value
  }
  return `${value.slice(0, maxLength)}...`
}

const MAC_PATTERN = /([0-9A-Fa-f]{2}(?::[0-9A-Fa-f]{2}){5})/

/**
 * The asset model has no dedicated MAC field, so imported MAC addresses are
 * preserved in remarks. This pulls one back out for display without changing
 * the model.
 */
export function extractMacAddress(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }
  const match = value.match(MAC_PATTERN)
  return match ? match[1].toUpperCase() : null
}
