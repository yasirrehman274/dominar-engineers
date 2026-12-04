"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArchiveIcon,
  BoxesIcon,
  CircleCheckIcon,
  PlusIcon,
  UserCheckIcon,
  WrenchIcon,
} from "lucide-react"

import { AssetTable } from "@/components/assets/asset-table"
import { DeleteAssetDialog } from "@/components/assets/delete-asset-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { Pagination } from "@/components/shared/pagination"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCollection, useQuery } from "@/hooks/use-data"
import { getAssets, getAssetStats } from "@/services/asset.service"
import { getAssetTypeFilterNames } from "@/services/assetType.service"
import { ASSET_CONDITIONS, ASSET_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatCurrency, formatNumber, includesIgnoreCase } from "@/lib/format"
import type { Asset } from "@/types"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

const EMPTY_STATS = {
  total: 0,
  available: 0,
  assigned: 0,
  repair: 0,
  retired: 0,
  totalValue: 0,
}

export default function AssetsPage() {
  const {
    data: assets,
    loading,
    error,
    refresh,
  } = useCollection(getAssets, { storageKey: STORAGE_KEYS.assets })
  const { data: stats, loading: statsLoading, refresh: refreshStats } = useQuery(getAssetStats, {
    storageKey: STORAGE_KEYS.assets,
    initialData: EMPTY_STATS,
  })
  const { data: categoryNames } = useQuery(getAssetTypeFilterNames, {
    storageKey: [STORAGE_KEYS.assets, STORAGE_KEYS.assetTypes],
    initialData: [],
  })

  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState("All")
  const [status, setStatus] = React.useState("All")
  const [condition, setCondition] = React.useState("All")
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [deleteTarget, setDeleteTarget] = React.useState<Asset | null>(null)

  const filtered = React.useMemo(() => {
    const term = search.trim()
    return assets.filter((asset) => {
      const matchesCategory = category === "All" || asset.category === category
      const matchesStatus = status === "All" || asset.status === status
      const matchesCondition = condition === "All" || asset.condition === condition
      const matchesSearch =
        !term ||
        [
          asset.assetId,
          asset.category,
          asset.brand,
          asset.model,
          asset.serialNumber,
        ].some((field) => includesIgnoreCase(field, term))
      return matchesCategory && matchesStatus && matchesCondition && matchesSearch
    })
  }, [assets, category, condition, search, status])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageItems = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, pageSize, safePage]
  )

  function resetPage() {
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Assets"
        description="Company equipment with purchase details, condition and status."
        actions={
          <Button nativeButton={false} render={<Link href="/assets/new" />}>
            <PlusIcon />
            Add Asset
          </Button>
        }
      />

      <section
        aria-label="Asset totals"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        <StatCard
          title="Total Assets"
          icon={BoxesIcon}
          loading={statsLoading}
          value={formatNumber(stats.total)}
          description="Registered equipment"
        />
        <StatCard
          title="Available"
          icon={CircleCheckIcon}
          loading={statsLoading}
          value={formatNumber(stats.available)}
          description="Ready to be issued"
        />
        <StatCard
          title="Assigned"
          icon={UserCheckIcon}
          loading={statsLoading}
          value={formatNumber(stats.assigned)}
          description="With employees now"
        />
        <StatCard
          title="Repair"
          icon={WrenchIcon}
          loading={statsLoading}
          value={formatNumber(stats.repair)}
          description="Under maintenance"
        />
        <StatCard
          title="Retired"
          icon={ArchiveIcon}
          loading={statsLoading}
          value={formatNumber(stats.retired)}
          description="No longer in service"
        />
      </section>

      <ListToolbar
        summary={`${formatNumber(filtered.length)} of ${formatNumber(assets.length)} assets · ${formatCurrency(stats.totalValue)} purchase value`}
      >
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value)
            resetPage()
          }}
          placeholder="Search ID, type, brand, model or serial"
          className="sm:w-72"
        />
        <FilterSelect
          value={category}
          onValueChange={(value) => {
            setCategory(value)
            resetPage()
          }}
          ariaLabel="Filter by asset type"
          placeholder="All Asset Types"
          options={[
            { label: "All Asset Types", value: "All" },
            ...categoryNames.map((item) => ({ label: item, value: item })),
          ]}
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => {
            setStatus(value)
            resetPage()
          }}
          ariaLabel="Filter by status"
          placeholder="All Statuses"
          options={[
            { label: "All Statuses", value: "All" },
            ...ASSET_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
        <FilterSelect
          value={condition}
          onValueChange={(value) => {
            setCondition(value)
            resetPage()
          }}
          ariaLabel="Filter by condition"
          placeholder="All Conditions"
          options={[
            { label: "All Conditions", value: "All" },
            ...ASSET_CONDITIONS.map((item) => ({ label: item, value: item })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex min-w-0 flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={10} columns={9} />
            ) : pageItems.length === 0 ? (
              <EmptyState
                icon={BoxesIcon}
                title="No assets found"
                description={
                  search || category !== "All" || status !== "All" || condition !== "All"
                    ? "No asset matches the current search or filters."
                    : "Register your first company asset to start tracking equipment."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/assets/new" />}>
                    <PlusIcon />
                    Add Asset
                  </Button>
                }
              />
            ) : (
              <>
                <AssetTable
                  assets={pageItems}
                  startIndex={(safePage - 1) * pageSize}
                  onDelete={setDeleteTarget}
                />
                <Pagination
                  total={filtered.length}
                  page={safePage}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={(next) => {
                    setPageSize(next)
                    setPage(1)
                  }}
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}

      <DeleteAssetDialog
        asset={deleteTarget}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
          }
        }}
        onDeleted={async () => {
          setDeleteTarget(null)
          await refresh()
          refreshStats()
        }}
      />
    </>
  )
}