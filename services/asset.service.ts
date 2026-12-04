import { STORAGE_KEYS } from "@/lib/constants"
import { includesIgnoreCase } from "@/lib/format"
import { assetStore, assignmentStore } from "@/services/stores"
import type {
  Asset,
  AssetFilters,
  AssetInput,
  AssetStats,
  AssetStatus,
  SelectOption,
} from "@/types"

export async function getAssets(): Promise<Asset[]> {
  const all = await assetStore.list()
  return [...all].sort((a, b) => a.assetId.localeCompare(b.assetId))
}

export async function getAssetById(id: string): Promise<Asset | null> {
  return assetStore.get(id)
}

export async function getAssetsByStatus(status: AssetStatus): Promise<Asset[]> {
  return (await getAssets()).filter((asset) => asset.status === status)
}

/** Assets that can be handed to an employee right now. */
export async function getAssignableAssets(): Promise<Asset[]> {
  return getAssetsByStatus("Available")
}

export async function searchAssets(term: string): Promise<Asset[]> {
  const query = term.trim()
  if (!query) {
    return getAssets()
  }
  return (await getAssets()).filter((asset) =>
    [
      asset.assetId,
      asset.category,
      asset.brand,
      asset.model,
      asset.serialNumber,
      asset.invoiceNumber ?? "",
    ].some((field) => includesIgnoreCase(field, query))
  )
}

export async function filterAssets(filters: AssetFilters): Promise<Asset[]> {
  const { search, category, status, condition } = filters
  const base = await getAssets()

  return base.filter((asset) => {
    if (category && category !== "All" && asset.category !== category) {
      return false
    }
    if (status && status !== "All" && asset.status !== status) {
      return false
    }
    if (condition && condition !== "All" && asset.condition !== condition) {
      return false
    }
    if (search && search.trim()) {
      const query = search.trim()
      const haystack = [
        asset.assetId,
        asset.category,
        asset.brand,
        asset.model,
        asset.serialNumber,
        asset.invoiceNumber ?? "",
      ]
      if (!haystack.some((field) => includesIgnoreCase(field, query))) {
        return false
      }
    }
    return true
  })
}

export async function getAssetOptions(assets?: Asset[]): Promise<SelectOption[]> {
  const list = assets ?? (await getAssignableAssets())
  return list.map((asset) => ({
    label: `${asset.assetId} — ${asset.brand.trim() || "Brand not provided"} — ${
      asset.model.trim() || "Model not provided"
    }`,
    value: asset.id,
    description: asset.category,
    keywords: [
      asset.assetId,
      asset.category,
      asset.brand,
      asset.model,
      asset.serialNumber,
    ].filter(Boolean),
  }))
}

export async function countAssetsByStatus(): Promise<Record<AssetStatus, number>> {
  const assets = await getAssets()
  return assets.reduce<Record<AssetStatus, number>>(
    (totals, asset) => {
      totals[asset.status] += 1
      return totals
    },
    { Available: 0, Assigned: 0, Repair: 0, Retired: 0 }
  )
}

export async function getTotalAssetValue(): Promise<number> {
  return (await getAssets()).reduce((total, asset) => total + (asset.purchasePrice ?? 0), 0)
}

/** Aggregated totals for the assets list, calculated from `data/assets.ts`. */
export async function getAssetStats(): Promise<AssetStats> {
  const assets = await getAssets()
  const byStatus = assets.reduce<Record<AssetStatus, number>>(
    (totals, asset) => {
      totals[asset.status] += 1
      return totals
    },
    { Available: 0, Assigned: 0, Repair: 0, Retired: 0 }
  )

  return {
    total: assets.length,
    available: byStatus.Available,
    assigned: byStatus.Assigned,
    repair: byStatus.Repair,
    retired: byStatus.Retired,
    totalValue: assets.reduce((total, asset) => total + (asset.purchasePrice ?? 0), 0),
  }
}

export async function isAssetIdTaken(
  assetId: string,
  exceptId?: string
): Promise<boolean> {
  const normalized = assetId.trim().toLowerCase()
  const all = await getAssets()
  return all.some(
    (asset) => asset.id !== exceptId && asset.assetId.toLowerCase() === normalized
  )
}

export async function createAsset(input: AssetInput): Promise<Asset> {
  if (await isAssetIdTaken(input.assetId)) {
    throw new Error(`Asset ID "${input.assetId}" is already in use.`)
  }
  return assetStore.create(input)
}

export async function updateAsset(id: string, input: AssetInput): Promise<Asset> {
  if (await isAssetIdTaken(input.assetId, id)) {
    throw new Error(`Asset ID "${input.assetId}" is already in use.`)
  }
  return assetStore.update(id, input)
}

/**
 * Returns why an asset cannot be deleted, or `null` when it is safe to delete.
 *
 * Only an active assignment blocks deletion. Returned handovers are kept as
 * history, so an asset that was returned can still be deleted and its past
 * assignment records remain for audit (shown as "Deleted asset").
 */
export async function getAssetDeletionBlockReason(id: string): Promise<string | null> {
  const assignments = await assignmentStore.list()
  if (
    assignments.some(
      (assignment) => assignment.assetId === id && assignment.status === "Active"
    )
  ) {
    return "This asset is currently assigned to an employee. Return the asset before deleting it."
  }
  return null
}

/**
 * Deletes an asset through the shared CRUD service. Refused while an active
 * assignment exists so the asset status can never drift from the assignment
 * list. Historical (returned) assignments are intentionally left untouched.
 */
export async function deleteAsset(id: string): Promise<void> {
  const asset = await assetStore.get(id)
  if (!asset) {
    throw new Error("This asset no longer exists. Refresh the page and try again.")
  }
  const reason = await getAssetDeletionBlockReason(id)
  if (reason) {
    throw new Error(reason)
  }
  await assetStore.remove(id)
}

/** Called by the assignment service whenever an asset changes hands. */
export async function patchAsset(
  id: string,
  patch: Partial<Pick<Asset, "status" | "condition">>
): Promise<void> {
  await assetStore.update(id, patch)
}

/** Lists every storage key, used by the settings screen to reset demo data. */
export async function listCollectionKeys(): Promise<string[]> {
  return [
    STORAGE_KEYS.employees,
    STORAGE_KEYS.departments,
    STORAGE_KEYS.designations,
    STORAGE_KEYS.assets,
    STORAGE_KEYS.assetTypes,
    STORAGE_KEYS.assetAssignments,
    STORAGE_KEYS.networkDevices,
    STORAGE_KEYS.networkDeviceTypes,
    STORAGE_KEYS.visitors,
    STORAGE_KEYS.parcels,
  ]
}
