/**
 * Asset category / type name. Sourced from the admin-managed Asset Types
 * master list (`services/assetType.service.ts`), so new types can be added or
 * renamed without a code change. Assets store the type by name; the type keeps
 * a stable internal id.
 */
export type AssetCategory = string

export type AssetStatus = "Available" | "Assigned" | "Repair" | "Retired"

export type AssetCondition = "Excellent" | "Good" | "Fair" | "Poor"

export interface Asset {
  /** Internal record identifier. */
  id: string
  /** Manually assigned asset ID, e.g. "DE-LAP-001". Never auto-generated. */
  assetId: string
  category: AssetCategory
  brand: string
  model: string
  serialNumber: string
  /** ISO date string. Optional. */
  purchaseDate?: string
  /** Purchase value in PKR. Optional. */
  purchasePrice?: number
  /** ISO date string when the warranty ends. Optional. */
  warrantyExpiry?: string
  condition: AssetCondition
  status: AssetStatus
  /** Invoice or supplier reference. */
  invoiceNumber?: string
  remarks?: string
}

export type AssetInput = Omit<Asset, "id">

/** Aggregated asset totals for the list summary cards, derived from assets.ts. */
export interface AssetStats {
  total: number
  available: number
  assigned: number
  repair: number
  retired: number
  totalValue: number
}

export interface AssetFilters {
  search?: string
  category?: AssetCategory | "All"
  status?: AssetStatus | "All"
  condition?: AssetCondition | "All"
}
