import { includesIgnoreCase } from "@/lib/format"
import { assetStore, assetTypeStore } from "@/services/stores"
import type {
  AssetType,
  AssetTypeFilters,
  AssetTypeInput,
  AssetTypeWithCount,
  RecordStatus,
} from "@/types"

/** Case-insensitive comparison key for type names. */
function normalise(name: string): string {
  return name.trim().toLowerCase()
}

export async function getAssetTypes(): Promise<AssetType[]> {
  const types = await assetTypeStore.list()
  return [...types].sort((a, b) => a.name.localeCompare(b.name))
}

export async function getActiveAssetTypes(): Promise<AssetType[]> {
  return (await getAssetTypes()).filter((type) => type.status === "Active")
}

export async function getAssetTypeById(id: string): Promise<AssetType | null> {
  return assetTypeStore.get(id)
}

export async function isAssetTypeNameTaken(name: string, excludeId?: string): Promise<boolean> {
  const target = normalise(name)
  if (!target) {
    return false
  }
  const types = await assetTypeStore.list()
  return types.some((type) => type.id !== excludeId && normalise(type.name) === target)
}

/** Validates a name and returns it trimmed, throwing a user-facing message otherwise. */
async function assertNameAvailable(name: string, excludeId?: string): Promise<string> {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new Error("Asset type name is required.")
  }
  if (await isAssetTypeNameTaken(trimmed, excludeId)) {
    throw new Error(`An asset type named "${trimmed}" already exists.`)
  }
  return trimmed
}

export async function createAssetType(input: AssetTypeInput): Promise<AssetType> {
  const name = await assertNameAvailable(input.name)
  return assetTypeStore.create({ name, status: input.status })
}

/**
 * Renames and/or changes the status of a type. Renaming keeps the same internal
 * id and updates every asset that referenced the old name, so no asset is
 * orphaned or duplicated.
 */
export async function updateAssetType(id: string, input: AssetTypeInput): Promise<AssetType> {
  const current = await assetTypeStore.get(id)
  if (!current) {
    throw new Error("This asset type no longer exists. Refresh the page and try again.")
  }

  const nextName = await assertNameAvailable(input.name, id)
  const updated = await assetTypeStore.update(id, { name: nextName, status: input.status })

  if (nextName !== current.name) {
    const assets = await assetStore.list()
    let changed = false
    const next = assets.map((asset) => {
      if (asset.category === current.name) {
        changed = true
        return { ...asset, category: nextName }
      }
      return asset
    })
    if (changed) {
      await assetStore.replaceAll(next)
    }
  }

  return updated
}

export async function setAssetTypeStatus(id: string, status: RecordStatus): Promise<AssetType> {
  return assetTypeStore.update(id, { status })
}

export async function deactivateAssetType(id: string): Promise<AssetType> {
  return setAssetTypeStatus(id, "Inactive")
}

export async function activateAssetType(id: string): Promise<AssetType> {
  return setAssetTypeStatus(id, "Active")
}

/** Asset usage counts keyed by Asset Type id. */
export async function getAssetTypeUsageCounts(): Promise<Record<string, number>> {
  const [types, assets] = await Promise.all([assetTypeStore.list(), assetStore.list()])
  const counts: Record<string, number> = {}
  for (const type of types) {
    counts[type.id] = 0
  }
  const idByName = new Map(types.map((type) => [type.name, type.id]))
  for (const asset of assets) {
    const id = idByName.get(asset.category)
    if (id) {
      counts[id] += 1
    }
  }
  return counts
}

export async function getAssetTypesWithCounts(
  filters: AssetTypeFilters = {}
): Promise<AssetTypeWithCount[]> {
  const [types, counts] = await Promise.all([getAssetTypes(), getAssetTypeUsageCounts()])
  const term = filters.search?.trim() ?? ""
  const status = filters.status ?? "All"

  return types
    .filter((type) => (status === "All" ? true : type.status === status))
    .filter((type) => (term ? includesIgnoreCase(type.name, term) : true))
    .map((type) => ({ ...type, assetCount: counts[type.id] ?? 0 }))
}

/**
 * Names offered in asset filters: active types plus any type still used by an
 * existing asset, so historical records stay filterable without exposing
 * deactivated-and-unused types.
 */
export async function getAssetTypeFilterNames(): Promise<string[]> {
  const [types, counts] = await Promise.all([getAssetTypes(), getAssetTypeUsageCounts()])
  return types
    .filter((type) => type.status === "Active" || (counts[type.id] ?? 0) > 0)
    .map((type) => type.name)
}