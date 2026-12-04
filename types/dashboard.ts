import type { AssetStatus } from "@/types/asset"
import type { AssignmentStatus } from "@/types/assetAssignment"
import type { ParcelStatus } from "@/types/parcel"
import type { VisitorStatus } from "@/types/visitor"

export type ActivityKind = "employee" | "asset" | "assignment" | "visitor" | "parcel"

export interface ActivityEntry {
  id: string
  kind: ActivityKind
  /** Short, human readable description of what happened. */
  title: string
  /** Supporting detail, e.g. the department or asset ID. */
  description: string
  /** ISO date-time string used for ordering. */
  timestamp: string
  href: string
}

export interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  totalDepartments: number
  totalAssets: number
  assignedAssets: number
}

export interface DepartmentHeadcount {
  departmentId: string
  name: string
  code: string
  count: number
}

export interface StatusBreakdown<TStatus extends string> {
  status: TStatus
  count: number
}

export interface AssetOverviewSummary {
  total: number
  totalValue: number
  breakdown: StatusBreakdown<AssetStatus>[]
}

export interface AssignmentOverviewSummary {
  active: number
  returned: number
  breakdown: StatusBreakdown<AssignmentStatus>[]
}

export interface ReceptionOverviewSummary {
  todayVisitors: number
  visitorsInside: number
  todayParcels: number
  pendingItems: number
  visitorBreakdown: StatusBreakdown<VisitorStatus>[]
  parcelBreakdown: StatusBreakdown<ParcelStatus>[]
  recentVisitors: number
  recentParcels: number
}

export interface MonthlyCount {
  /** ISO month key, e.g. "2026-03". */
  month: string
  label: string
  count: number
}
