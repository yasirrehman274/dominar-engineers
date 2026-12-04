"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { SearchableSelect } from "@/components/shared/searchable-select"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

export const DEFAULT_PAGE_SIZES = [10, 25, 50, 100]

type PageNumber = number | "start-ellipsis" | "end-ellipsis"

/** Windows the page-number buttons so lists of 100+ pages stay readable. */
export function pageNumbers(totalPages: number, current: number): PageNumber[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "end-ellipsis", totalPages]
  }
  if (current >= totalPages - 3) {
    return [1, "start-ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }
  return [1, "start-ellipsis", current - 1, current, current + 1, "end-ellipsis", totalPages]
}

export function Pagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  className,
}: {
  total: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  pageSizeOptions?: readonly number[]
  className?: string
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1
  const to = Math.min(safePage * pageSize, total)

  const sizeOptions = pageSizeOptions.map((size) => ({
    label: `${size} per page`,
    value: String(size),
  }))

  if (total === 0) {
    return null
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-medium text-foreground">{from}–{to}</span> of{" "}
        <span className="font-medium text-foreground">{total}</span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <SearchableSelect
          value={String(pageSize)}
          onValueChange={(value) => {
            const next = Number(value)
            if (Number.isFinite(next) && next > 0) {
              onPageSizeChange(next)
            }
          }}
          options={sizeOptions}
          placeholder="Rows per page"
          ariaLabel="Rows per page"
          triggerClassName="h-9 w-32"
        />

        <nav aria-label="Pagination" className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1}
            aria-label="Previous page"
          >
            <ChevronLeftIcon />
          </Button>

          {pageNumbers(pageCount, safePage).map((item, index) =>
            typeof item === "number" ? (
              <Button
                key={item}
                variant={item === safePage ? "default" : "ghost"}
                size="icon-sm"
                onClick={() => onPageChange(item)}
                aria-current={item === safePage ? "page" : undefined}
                aria-label={`Page ${item}`}
              >
                {item}
              </Button>
            ) : (
              <span
                key={`${item}-${index}`}
                aria-hidden
                className="px-1 text-sm text-muted-foreground"
              >
                …
              </span>
            )
          )}

          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= pageCount}
            aria-label="Next page"
          >
            <ChevronRightIcon />
          </Button>
        </nav>
      </div>
    </div>
  )
}