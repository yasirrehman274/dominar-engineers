"use client"

import * as React from "react"

export const REPORT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const
export const DEFAULT_REPORT_PAGE_SIZE = 25

/** Client-side paging shared by every report table. */
export function usePagination<T>(rows: T[], defaultPageSize = DEFAULT_REPORT_PAGE_SIZE) {
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(defaultPageSize)

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => rows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [rows, pageSize, safePage]
  )

  const resetPage = React.useCallback(() => setPage(1), [])

  const onPageSizeChange = React.useCallback((next: number) => {
    setPageSize(next)
    setPage(1)
  }, [])

  return {
    page: safePage,
    pageSize,
    pageItems,
    startIndex: (safePage - 1) * pageSize,
    total: rows.length,
    setPage,
    resetPage,
    onPageSizeChange,
  }
}