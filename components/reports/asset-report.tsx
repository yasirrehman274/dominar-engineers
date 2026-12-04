"use client"

import * as React from "react"
import Link from "next/link"
import { BoxesIcon, ClipboardListIcon, HardDriveIcon, WalletIcon } from "lucide-react"

import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { ListToolbar, withAllOption } from "@/components/shared/list-toolbar"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { CountList, ReportSection } from "@/components/reports/report-section"
import { DateRangeFilter } from "@/components/reports/date-range-filter"
import { ExportButton } from "@/components/reports/report-actions"
import { ReportTable, type ReportColumn } from "@/components/reports/report-table"
import { useQuery } from "@/hooks/use-data"
import { getAssetInventoryRows, getAssetReport } from "@/services/report.service"
import { getAssetTypeFilterNames } from "@/services/assetType.service"
import { ASSET_CONDITIONS, ASSET_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import {
  DEFAULT_DATE_RANGE,
  resolveDateRange,
  type DateRange,
  type DateRangePreset,
} from "@/lib/date-range"
import { formatCurrency, formatNumber } from "@/lib/format"
import { ASSET_CONDITION_TONES, ASSET_STATUS_TONES, toneFor } from "@/lib/status-tone"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Asset } from "@/types"

const STORAGE = [
  STORAGE_KEYS.assets,
  STORAGE_KEYS.assetTypes,
  STORAGE_KEYS.assetAssignments,
  STORAGE_KEYS.employees,
]

export function AssetReport() {
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState("All")
  const [status, setStatus] = React.useState("All")
  const [condition, setCondition] = React.useState("All")
  const [preset, setPreset] = React.useState<DateRangePreset>("all")
  const [custom, setCustom] = React.useState<DateRange>(DEFAULT_DATE_RANGE)

  const range = resolveDateRange(preset, custom)

  const summary = useQuery(getAssetReport, { storageKey: STORAGE })
  const { data: categoryNames } = useQuery(getAssetTypeFilterNames, {
    storageKey: STORAGE,
    initialData: [],
  })
  const rows = useQuery(
    () =>
      getAssetInventoryRows({
        search,
        category: category as Asset["category"] | "All",
        status: status as Asset["status"] | "All",
        condition: condition as Asset["condition"] | "All",
        range,
      }),
    {
      storageKey: STORAGE,
      deps: [search, category, status, condition, preset, custom.from, custom.to],
      initialData: [],
    }
  )

  const columns: ReportColumn<Asset>[] = [
    {
      header: "Asset",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <Link href={`/assets/${row.id}`} className="font-mono text-xs font-medium hover:underline">
            {row.assetId}
          </Link>
          <span className="text-xs text-muted-foreground">
            {row.brand} {row.model}
          </span>
        </div>
      ),
    },
    { header: "Category", cell: (row) => row.category },
    { header: "Serial", cell: (row) => row.serialNumber },
    {
      header: "Condition",
      className: "w-32",
      cell: (row) => (
        <StatusBadge status={row.condition} tone={ASSET_CONDITION_TONES[row.condition]} />
      ),
    },
    {
      header: "Status",
      className: "w-32",
      cell: (row) => <StatusBadge status={row.status} tone={ASSET_STATUS_TONES[row.status]} />,
    },
    {
      header: "Value",
      className: "w-28 text-right",
      cell: (row) =>
        row.purchasePrice ? (
          <span className="tabular-nums">{formatCurrency(row.purchasePrice)}</span>
        ) : (
          "—"
        ),
    },
  ]

  return (
    <>
      {summary.error ? (
        <ErrorState message={summary.error} onRetry={summary.refresh} />
      ) : summary.loading || !summary.data ? (
        <ContentSkeleton className="h-24" />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Assets"
              icon={BoxesIcon}
              value={formatNumber(summary.data.total)}
            />
            <StatCard
              title="Purchase Value"
              icon={WalletIcon}
              value={formatCurrency(summary.data.totalValue)}
            />
            <StatCard
              title="Available"
              icon={ClipboardListIcon}
              value={formatNumber(summary.data.available)}
            />
            <StatCard
              title="Assigned"
              icon={HardDriveIcon}
              value={formatNumber(summary.data.assigned)}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="Assets by Category" description="Count and purchase value.">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="w-24 text-right">Units</TableHead>
                    <TableHead className="w-36 text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.data.byCategory.map((row) => (
                    <TableRow key={row.category}>
                      <TableCell>{row.category}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatNumber(row.count)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(row.value)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableCaption className="sr-only">Assets per category</TableCaption>
              </Table>
            </ReportSection>

            <ReportSection title="Assets by Status and Condition">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <p className="text-xs tracking-wide text-muted-foreground uppercase">Status</p>
                  <ul className="flex flex-col gap-2">
                    {summary.data.byStatus.map((row) => (
                      <li
                        key={row.status}
                        className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                      >
                        <StatusBadge status={row.status} tone={toneFor(row.status)} />
                        <span className="text-sm font-medium tabular-nums">
                          {formatNumber(row.count)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-3">
                  <p className="text-xs tracking-wide text-muted-foreground uppercase">Condition</p>
                  <ul className="flex flex-col gap-2">
                    {summary.data.byCondition.map((row) => (
                      <li
                        key={row.status}
                        className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                      >
                        <StatusBadge status={row.status} tone={toneFor(row.status)} />
                        <span className="text-sm font-medium tabular-nums">
                          {formatNumber(row.count)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ReportSection>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="Assets by Brand">
              <CountList
                rows={summary.data.byBrand.map((row) => ({
                  label: row.brand,
                  count: row.count,
                }))}
                total={summary.data.total}
              />
            </ReportSection>
            <ReportSection title="Assets per Employee" description="Currently issued equipment.">
              <CountList
                rows={summary.data.perEmployee.map((row) => ({
                  label: `${row.name} (${row.employeeCode})`,
                  count: row.count,
                }))}
                total={summary.data.assignmentCount}
              />
            </ReportSection>
          </section>
        </>
      )}

      <ReportSection
        title="Asset Inventory"
        description="Search and filter every asset; open a row for its full record."
        actions={
          <ExportButton
            filename="assets-report"
            rows={rows.data ?? []}
            columns={[
              { header: "Asset ID", value: (row) => row.assetId },
              { header: "Category", value: (row) => row.category },
              { header: "Brand", value: (row) => row.brand },
              { header: "Model", value: (row) => row.model },
              { header: "Serial", value: (row) => row.serialNumber },
              { header: "Condition", value: (row) => row.condition },
              { header: "Status", value: (row) => row.status },
              { header: "Purchase Value", value: (row) => row.purchasePrice ?? "" },
            ]}
          />
        }
      >
        <div className="mb-4">
          <ListToolbar summary={`${formatNumber(rows.data?.length ?? 0)} assets`}>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              placeholder="Search ID, brand, model or serial"
              className="sm:w-72"
            />
            <FilterSelect
              value={category}
              onValueChange={setCategory}
              ariaLabel="Filter by category"
              options={withAllOption(categoryNames, "All categories")}
            />
            <FilterSelect
              value={status}
              onValueChange={setStatus}
              ariaLabel="Filter by status"
              options={withAllOption(ASSET_STATUSES, "All statuses")}
            />
            <FilterSelect
              value={condition}
              onValueChange={setCondition}
              ariaLabel="Filter by condition"
              options={withAllOption(ASSET_CONDITIONS, "All conditions")}
            />
            <DateRangeFilter
              preset={preset}
              onPresetChange={setPreset}
              custom={custom}
              onCustomChange={setCustom}
            />
          </ListToolbar>
        </div>

        {rows.error ? (
          <ErrorState message={rows.error} onRetry={rows.refresh} />
        ) : rows.loading ? (
          <ContentSkeleton className="h-72" />
        ) : (
          <ReportTable
            rows={rows.data ?? []}
            columns={columns}
            rowKey={(row: Asset) => row.id}
            resetKey={`${search}|${category}|${status}|${condition}|${preset}|${custom.from}|${custom.to}`}
            emptyIcon={BoxesIcon}
            emptyTitle="No assets found"
            emptyDescription="Try changing the search or filters."
          />
        )}
      </ReportSection>
    </>
  )
}