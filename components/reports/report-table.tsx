"use client"

import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { Pagination } from "@/components/shared/pagination"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { REPORT_PAGE_SIZE_OPTIONS, usePagination } from "@/hooks/use-pagination"

export interface ReportColumn<T> {
  header: string
  className?: string
  cell: (row: T) => React.ReactNode
}

/**
 * Shared report table: display-only Sr. No., client pagination and an empty
 * state. Resets to the first page whenever `resetKey` changes (search/filters).
 */
export function ReportTable<T>({
  rows,
  columns,
  rowKey,
  resetKey,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: {
  rows: T[]
  columns: ReportColumn<T>[]
  rowKey: (row: T) => string
  resetKey?: string
  emptyIcon: LucideIcon
  emptyTitle: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
}) {
  const { pageItems, page, pageSize, total, startIndex, setPage, onPageSizeChange } =
    usePagination(rows)

  React.useEffect(() => {
    setPage(1)
  }, [resetKey, setPage])

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">Sr. No.</TableHead>
              {columns.map((column) => (
                <TableHead key={column.header} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
<TableBody>
              {pageItems.map((row, index) => (
                <TableRow key={rowKey(row)}>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {startIndex + index + 1}
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell key={column.header} className={column.className}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          <TableCaption className="sr-only">Report rows</TableCaption>
        </Table>
      </div>
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={REPORT_PAGE_SIZE_OPTIONS}
      />
    </div>
  )
}