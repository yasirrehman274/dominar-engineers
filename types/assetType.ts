import type { RecordStatus } from "@/types/department"

/** Admin-managed asset type (category) master record. */
export interface AssetType {
  /** Stable internal identifier. Renaming a type keeps this id unchanged. */
  id: string
  /** Unique (case-insensitive) display name shown in forms, filters and tables. */
  name: string
  status: RecordStatus
}

export type AssetTypeInput = Omit<AssetType, "id">

/** Asset type plus how many assets currently reference it. */
export interface AssetTypeWithCount extends AssetType {
  assetCount: number
}

export interface AssetTypeFilters {
  search?: string
  status?: RecordStatus | "All"
}