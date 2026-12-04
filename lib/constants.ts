import type {
  AssetCategory,
  AssetCondition,
  AssetStatus,
  AssignmentStatus,
  DeviceOwnership,
  EmployeeStatus,
  KeyHandoverStatus,
  NetworkAccess,
  ParcelStatus,
  RecordStatus,
  VehicleKeyStatus,
  VisitorStatus,
} from "@/types"

/** Namespace every browser-stored key with the product name. */
export const STORAGE_PREFIX = "dominar-engineers"

/** Bump when `data/assets.ts` is replaced so browsers drop stale asset records. */
export const ASSETS_SEED_VERSION = "2026-12-02-laptops-xlsx-v3-assignments-cleared"

/** Bump when `data/assetAssignments.ts` changes so browsers drop stale history. */
export const ASSET_ASSIGNMENTS_SEED_VERSION = "2026-12-02-clear-assignments"

/** Bump when `data/vehicles.ts` is replaced so browsers drop stale vehicle records. */
export const VEHICLES_SEED_VERSION = "2026-12-04-cars-xlsx-v1"

export const STORAGE_KEYS = {
  employees: `${STORAGE_PREFIX}:employees`,
  departments: `${STORAGE_PREFIX}:departments`,
  designations: `${STORAGE_PREFIX}:designations`,
  assets: `${STORAGE_PREFIX}:assets`,
  assetTypes: `${STORAGE_PREFIX}:asset-types`,
  assetAssignments: `${STORAGE_PREFIX}:asset-assignments`,
  networkDevices: `${STORAGE_PREFIX}:network-devices`,
  networkDeviceTypes: `${STORAGE_PREFIX}:network-device-types`,
  visitors: `${STORAGE_PREFIX}:visitors`,
  parcels: `${STORAGE_PREFIX}:parcels`,
  vehicles: `${STORAGE_PREFIX}:vehicles`,
  vehicleKeyHandovers: `${STORAGE_PREFIX}:vehicle-key-handovers`,
  vehicleReadings: `${STORAGE_PREFIX}:vehicle-readings`,
  settings: `${STORAGE_PREFIX}:settings`,
} as const

export const APP_BRAND = {
  name: "Dominar Engineers",
  shortName: "DE",
  subtitle: "Management System",
  title: "Dominar Engineers | Management System",
  description:
    "Internal employee and asset management system for Dominar Engineers.",
} as const

/** Mock session user. Replaced by the real session once the API exists. */
export const CURRENT_USER = {
  name: "Admin User",
  role: "Administrator",
  email: "admin@dominarengineers.com",
} as const

export const DEFAULT_SETTINGS = {
  companyName: "Dominar Engineers",
  shortName: "DE",
  subtitle: "Management System",
  address: "Head Office, 14-Canal Road, Gulberg, Lahore",
  phone: "+92 42 3577 1200",
  email: "info@dominarengineers.com",
  employeeIdPrefix: "DE-EMP",
  assetIdPrefix: "DE-LAP",
  currency: "PKR",
} as const

export const EMPLOYEE_STATUSES: EmployeeStatus[] = ["Active", "Inactive"]

export const RECORD_STATUSES: RecordStatus[] = ["Active", "Inactive"]

export const DEVICE_OWNERSHIPS: DeviceOwnership[] = ["Company", "Personal"]

export const NETWORK_ACCESS_VALUES: NetworkAccess[] = ["Allowed", "Blocked"]

export const ASSET_STATUSES: AssetStatus[] = [
  "Available",
  "Assigned",
  "Repair",
  "Retired",
]

export const ASSET_CONDITIONS: AssetCondition[] = [
  "Excellent",
  "Good",
  "Fair",
  "Poor",
]

export const ASSIGNMENT_STATUSES: AssignmentStatus[] = ["Active", "Returned"]

export const VEHICLE_KEY_STATUSES: VehicleKeyStatus[] = ["Available", "Issued"]

export const KEY_HANDOVER_STATUSES: KeyHandoverStatus[] = ["Active", "Returned"]

export const VISITOR_STATUSES: VisitorStatus[] = ["Expected", "Inside", "Left"]

export const PARCEL_STATUSES: ParcelStatus[] = [
  "Pending",
  "Received",
  "Delivered",
  "Returned",
]

export const COURIERS = [
  "TCS",
  "Leopards",
  "DHL",
  "Pakistan Post",
  "BlueEx",
  "Courier & Logistics",
] as const

/**
 * Suggested ID prefixes for well-known asset types. Asset Types are managed
 * dynamically, so unknown names fall back to `ASSET_PREFIX_FALLBACK` at the
 * call site in `components/assets/asset-form.tsx`.
 */
export const ASSET_CATEGORY_PREFIXES: Record<AssetCategory, string> = {
  Laptop: "LAP",
  Desktop: "DSK",
  Monitor: "MON",
  Printer: "PRN",
  Mobile: "MOB",
  Tablet: "TAB",
  Keyboard: "KBD",
  Mouse: "MSE",
  UPS: "UPS",
  Router: "RTR",
  Switch: "SWT",
  Projector: "PRJ",
  Headset: "HDS",
  Other: "OTH",
}

export const ALL_FILTER_VALUE = "All" as const

/** Used when an asset type has no well-known ID prefix. */
export const ASSET_PREFIX_FALLBACK = "AST"
