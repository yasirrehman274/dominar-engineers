"use client"

import * as React from "react"
import Link from "next/link"
import { BoxesIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { AssetTypeTable } from "@/components/asset-types/asset-type-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ListToolbar } from "@/components/shared/list-toolbar"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { SearchInput } from "@/components/shared/search-input"
import { FilterSelect } from "@/components/shared/select-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useQuery } from "@/hooks/use-data"
import { RECORD_STATUSES, STORAGE_KEYS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import {
  activateAssetType,
  deactivateAssetType,
  getAssetTypesWithCounts,
} from "@/services/assetType.service"
import type { AssetTypeWithCount, RecordStatus } from "@/types"

export default function AssetTypesPage() {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<RecordStatus | "All">("All")
  const [deactivateTarget, setDeactivateTarget] = React.useState<AssetTypeWithCount | null>(null)

  const { data, loading, error, refresh } = useQuery(
    () => getAssetTypesWithCounts({ search, status }),
    {
      storageKey: [STORAGE_KEYS.assetTypes, STORAGE_KEYS.assets],
      deps: [search, status],
      initialData: [],
    }
  )

  const isFiltered = search.trim() !== "" || status !== "All"

  function handleToggleStatus(type: AssetTypeWithCount) {
    if (type.status === "Active") {
      setDeactivateTarget(type)
      return
    }
    void activateAssetType(type.id).then(async () => {
      toast.success(`"${type.name}" activated.`)
      await refresh()
    })
  }

  async function handleDeactivate() {
    if (!deactivateTarget) {
      return
    }
    await deactivateAssetType(deactivateTarget.id)
    toast.success(`"${deactivateTarget.name}" deactivated. Existing assets keep their type.`)
    await refresh()
  }

  return (
    <>
      <PageHeader
        title="Asset Types"
        description="Manage the asset types offered in the asset form, filters and reports."
        actions={
          <Button nativeButton={false} render={<Link href="/settings/asset-types/new" />}>
            <PlusIcon />
            Add Asset Type
          </Button>
        }
      />

      <ListToolbar summary={`${formatNumber(data.length)} asset types`}>
        <SearchInput
          value={search}
          onValueChange={setSearch}
          placeholder="Search asset types"
          className="sm:w-72"
        />
        <FilterSelect
          value={status}
          onValueChange={(value) => setStatus(value as RecordStatus | "All")}
          ariaLabel="Filter by status"
          options={[
            { label: "All Statuses", value: "All" },
            ...RECORD_STATUSES.map((item) => ({ label: item, value: item })),
          ]}
        />
      </ListToolbar>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            {loading ? (
              <TableSkeleton rows={6} columns={5} />
            ) : data.length === 0 ? (
              <EmptyState
                icon={BoxesIcon}
                title="No asset types found"
                description={
                  isFiltered
                    ? "No asset type matches the current search or filters."
                    : "Add your first asset type to start classifying equipment."
                }
                action={
                  <Button nativeButton={false} render={<Link href="/settings/asset-types/new" />}>
                    <PlusIcon />
                    Add Asset Type
                  </Button>
                }
              />
            ) : (
              <AssetTypeTable
                assetTypes={data}
                onToggleStatus={handleToggleStatus}
              />
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeactivateTarget(null)
          }
        }}
        title="Deactivate asset type?"
        description={
          deactivateTarget
            ? `"${deactivateTarget.name}" will no longer be offered for new assets. Its ${formatNumber(
                deactivateTarget.assetCount
              )} existing asset${
                deactivateTarget.assetCount === 1 ? "" : "s"
              } keep this type and remain visible in filters, tables and reports.`
            : ""
        }
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
      />
    </>
  )
}