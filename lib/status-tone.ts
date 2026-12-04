import type {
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

/** Semantic tone used by every status badge in the app. */
export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "primary"

export const EMPLOYEE_STATUS_TONES: Record<EmployeeStatus, StatusTone> = {
  Active: "success",
  Inactive: "neutral",
}

export const RECORD_STATUS_TONES: Record<RecordStatus, StatusTone> = {
  Active: "success",
  Inactive: "neutral",
}

export const ASSET_STATUS_TONES: Record<AssetStatus, StatusTone> = {
  Available: "success",
  Assigned: "info",
  Repair: "warning",
  Retired: "neutral",
}

export const ASSET_CONDITION_TONES: Record<AssetCondition, StatusTone> = {
  Excellent: "success",
  Good: "info",
  Fair: "warning",
  Poor: "danger",
}

export const ASSIGNMENT_STATUS_TONES: Record<AssignmentStatus, StatusTone> = {
  Active: "info",
  Returned: "success",
}

export const VISITOR_STATUS_TONES: Record<VisitorStatus, StatusTone> = {
  Expected: "warning",
  Inside: "success",
  Left: "neutral",
}

export const PARCEL_STATUS_TONES: Record<ParcelStatus, StatusTone> = {
  Pending: "warning",
  Received: "info",
  Delivered: "success",
  Returned: "neutral",
}

export const DEVICE_OWNERSHIP_TONES: Record<DeviceOwnership, StatusTone> = {
  Company: "primary",
  Personal: "info",
}

export const NETWORK_ACCESS_TONES: Record<NetworkAccess, StatusTone> = {
  Allowed: "success",
  Blocked: "danger",
}

export const VEHICLE_KEY_STATUS_TONES: Record<VehicleKeyStatus, StatusTone> = {
  Available: "success",
  Issued: "info",
}

export const KEY_HANDOVER_STATUS_TONES: Record<KeyHandoverStatus, StatusTone> = {
  Active: "info",
  Returned: "success",
}

/** Fallback so ad-hoc statuses still render sensibly. */
export function toneFor(value: string): StatusTone {
  switch (value) {
    case "Active":
    case "Available":
    case "Excellent":
    case "Delivered":
    case "Inside":
      return "success"
    case "Assigned":
    case "Received":
    case "Good":
      return "info"
    case "Repair":
    case "Fair":
    case "Probation":
    case "Pending":
    case "Expected":
      return "warning"
    case "Poor":
      return "danger"
    case "Retired":
    case "Resigned":
    case "Left":
    case "Returned":
    case "On Leave":
    case "Inactive":
      return "neutral"
    default:
      return "primary"
  }
}
