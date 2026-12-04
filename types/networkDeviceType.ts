import type { RecordStatus } from "@/types/department"

/** Admin-managed network device type (master data). */
export interface NetworkDeviceType {
  /** Stable internal identifier. Renaming keeps this id unchanged. */
  id: string
  /** Unique (case-insensitive) display name. */
  name: string
  status: RecordStatus
}

export type NetworkDeviceTypeInput = Omit<NetworkDeviceType, "id">

/** Device type plus how many registered devices use it. */
export interface NetworkDeviceTypeWithCount extends NetworkDeviceType {
  deviceCount: number
}

export interface NetworkDeviceTypeFilters {
  search?: string
  status?: RecordStatus | "All"
}