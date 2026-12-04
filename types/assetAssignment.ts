import type { AssetCondition } from "@/types/asset"

export type AssignmentStatus = "Active" | "Returned"

/** One record per handover. Kept after return so the asset keeps its full history. */
export interface AssetAssignment {
  id: string
  /** References `Asset.id` (internal) — the asset record, not the printed asset ID. */
  assetId: string
  /** References `Employee.id` (internal). */
  employeeId: string
  /** ISO date string. */
  assignedDate: string
  /** Condition recorded at the time of handover. */
  condition: AssetCondition
  remarks?: string
  status: AssignmentStatus
  /** ISO date string, set once the asset comes back. */
  returnedDate?: string | null
  /** Condition recorded at the time of return. */
  returnCondition?: AssetCondition | null
  /** Comma separated list, e.g. "Charger, Mouse". */
  missingAccessories?: string | null
  returnRemarks?: string | null
}

export type AssetAssignmentInput = Omit<
  AssetAssignment,
  "id" | "status" | "returnedDate" | "returnCondition" | "missingAccessories" | "returnRemarks"
>

export interface AssetReturnInput {
  returnedDate: string
  returnCondition: AssetCondition
  missingAccessories?: string | null
  returnRemarks?: string | null
}

export interface AssetAssignmentFilters {
  search?: string
  employeeId?: string
  assetId?: string
  status?: AssignmentStatus | "All"
}
