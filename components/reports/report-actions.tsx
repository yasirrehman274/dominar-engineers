"use client"

import { DownloadIcon, PrinterIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { downloadCsv, printPage, type CsvColumn } from "@/lib/export"

/** Dependency-free CSV export of the current (filtered) report rows. */
export function ExportButton<T>({
  filename,
  rows,
  columns,
}: {
  filename: string
  rows: T[]
  columns: CsvColumn<T>[]
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => downloadCsv(filename, rows, columns)}
      disabled={rows.length === 0}
    >
      <DownloadIcon />
      Export CSV
    </Button>
  )
}

export function PrintButton({ label = "Print report" }: { label?: string }) {
  return (
    <Button variant="outline" size="sm" onClick={printPage}>
      <PrinterIcon />
      {label}
    </Button>
  )
}