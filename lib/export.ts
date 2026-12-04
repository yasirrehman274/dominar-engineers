/**
 * Tiny, dependency-free helpers for printing and CSV export. Kept in `lib` so
 * report components stay free of browser plumbing.
 */

export interface CsvColumn<T> {
  header: string
  value: (row: T) => string | number | null | undefined
}

function escapeCsv(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return ""
  }
  const text = String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map((column) => escapeCsv(column.header)).join(",")
  const body = rows.map((row) => columns.map((column) => escapeCsv(column.value(row))).join(","))
  return [header, ...body].join("\r\n")
}

/** Triggers a client-side download. No-op outside the browser. */
export function downloadCsv<T>(filename: string, rows: T[], columns: CsvColumn<T>[]): void {
  if (typeof document === "undefined") {
    return
  }
  const csv = `\uFEFF${toCsv(rows, columns)}`
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename.endsWith(".csv") ? filename : `${filename}.csv`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

/** Opens the browser print dialog for the current page. */
export function printPage(): void {
  if (typeof window !== "undefined") {
    window.print()
  }
}