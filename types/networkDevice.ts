import type { RecordStatus } from "@/types/department"

export type DeviceOwnership = "Company" | "Personal"

export type NetworkAccess = "Allowed" | "Blocked"

/**
 * A network identity registered in the company registry.
 *
 * Distinct from `Asset` (physical company property) and `Employee` (the person
 * using it): a company laptop can have an Asset + a NetworkDevice, while a
 * personal phone has a NetworkDevice and an employee link but no Asset.
 * The Network module is the single source of truth for MAC/IP configuration.
 */
export interface NetworkDevice {
  id: string
  deviceName: string
  deviceTypeId: string
  ownership: DeviceOwnership
  /** Internal `Employee.id`. Optional. */
  employeeId: string | null
  /** Internal `Asset.id` for company-owned devices. Optional. */
  assetId: string | null
  /** Normalised as `AA:BB:CC:DD:EE:FF`. May be empty until entered. */
  macAddress: string
  /** IPv4 string. Optional, since DHCP devices may not have a fixed address. */
  ipAddress: string | null
  hostname: string | null
  /** Network name / SSID. */
  networkName: string | null
  status: RecordStatus
  networkAccess: NetworkAccess
  notes: string | null
}

export type NetworkDeviceInput = Omit<NetworkDevice, "id">

/**
 * Registration/authorization totals, calculated from the registry.
 * There is deliberately no online/offline metric — the app records an
 * authorization state, not live network monitoring.
 */
export interface NetworkDeviceStats {
  total: number
  authorized: number
  unauthorized: number
  company: number
  personal: number
  active: number
  inactive: number
}

export interface NetworkDeviceFilters {
  search?: string
  deviceTypeId?: string
  ownership?: DeviceOwnership | "All"
  employeeId?: string
  status?: RecordStatus | "All"
  networkAccess?: NetworkAccess | "All"
}