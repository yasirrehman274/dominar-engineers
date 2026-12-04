import {
  ASSET_STATUSES,
  ASSIGNMENT_STATUSES,
  PARCEL_STATUSES,
  VISITOR_STATUSES,
} from "@/lib/constants"
import { todayIso } from "@/lib/format"
import { countAssetsByStatus, getAssets, getTotalAssetValue } from "@/services/asset.service"
import {
  countAssignmentsByStatus,
  getActiveAssignments,
  getAssetAssignments,
} from "@/services/assetAssignment.service"
import { getDepartments } from "@/services/department.service"
import { countEmployeesByDepartment, getEmployees } from "@/services/employee.service"
import { getParcels, getParcelsForDate, getPendingParcels } from "@/services/parcel.service"
import {
  getVisitors,
  getVisitorsCurrentlyInside,
  getVisitorsForDate,
} from "@/services/visitor.service"
import type {
  ActivityEntry,
  AssetOverviewSummary,
  AssignmentOverviewSummary,
  DashboardStats,
  DepartmentHeadcount,
  ReceptionOverviewSummary,
} from "@/types"

export async function getDashboardStats(): Promise<DashboardStats> {
  const [employees, departments, assetStatus, activeAssignments] = await Promise.all([
    getEmployees(),
    getDepartments(),
    countAssetsByStatus(),
    getActiveAssignments(),
  ])

  return {
    totalEmployees: employees.length,
    activeEmployees: employees.filter((employee) => employee.status === "Active").length,
    totalDepartments: departments.length,
    totalAssets: Object.values(assetStatus).reduce((total, count) => total + count, 0),
    assignedAssets: activeAssignments.length,
  }
}

export async function getDepartmentHeadcount(): Promise<DepartmentHeadcount[]> {
  const [departments, counts] = await Promise.all([
    getDepartments(),
    countEmployeesByDepartment(),
  ])

  return departments
    .map((department) => ({
      departmentId: department.id,
      name: department.name,
      code: department.code,
      count: counts[department.id] ?? 0,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export async function getAssetOverview(): Promise<AssetOverviewSummary> {
  const [statusCounts, totalValue] = await Promise.all([
    countAssetsByStatus(),
    getTotalAssetValue(),
  ])

  return {
    total: Object.values(statusCounts).reduce((total, count) => total + count, 0),
    totalValue,
    breakdown: ASSET_STATUSES.map((status) => ({ status, count: statusCounts[status] })),
  }
}

export async function getAssignmentOverview(): Promise<AssignmentOverviewSummary> {
  const counts = await countAssignmentsByStatus()
  return {
    active: counts.Active,
    returned: counts.Returned,
    breakdown: ASSIGNMENT_STATUSES.map((status) => ({ status, count: counts[status] })),
  }
}

export async function getReceptionOverview(): Promise<ReceptionOverviewSummary> {
  const today = todayIso()
  const [todayVisitors, inside, todayParcels, pending, allVisitors, allParcels] =
    await Promise.all([
      getVisitorsForDate(today),
      getVisitorsCurrentlyInside(),
      getParcelsForDate(today),
      getPendingParcels(),
      getVisitors(),
      getParcels(),
    ])

  return {
    todayVisitors: todayVisitors.filter((visitor) => visitor.status !== "Expected").length,
    visitorsInside: inside.length,
    todayParcels: todayParcels.length,
    pendingItems: pending.length,
    visitorBreakdown: VISITOR_STATUSES.map((status) => ({
      status,
      count: allVisitors.filter((visitor) => visitor.status === status).length,
    })),
    parcelBreakdown: PARCEL_STATUSES.map((status) => ({
      status,
      count: allParcels.filter((parcel) => parcel.status === status).length,
    })),
    recentVisitors: allVisitors.length,
    recentParcels: allParcels.length,
  }
}

/**
 * One chronological feed built from the other modules, so the dashboard does not
 * need an activity table of its own.
 */
export async function getRecentActivity(limit = 8): Promise<ActivityEntry[]> {
  const [employees, assets, assignments, visitors, parcels] = await Promise.all([
    getEmployees(),
    getAssets(),
    getAssetAssignments(),
    getVisitors(),
    getParcels(),
  ])

  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const assetById = new Map(assets.map((asset) => [asset.id, asset]))

  const entries: ActivityEntry[] = [
    ...employees
      .filter((employee) => Boolean(employee.joiningDate))
      .map<ActivityEntry>((employee) => ({
        id: `activity-employee-${employee.id}`,
        kind: "employee",
        title: `${employee.name} joined the company`,
        description: `${employee.employeeId} · joined ${employee.joiningDate}`,
        timestamp: `${employee.joiningDate}T09:00:00`,
        href: `/employees/${employee.id}`,
      })),
    ...assignments.map<ActivityEntry>((assignment) => {
      const assetLabel = assetById.get(assignment.assetId)?.assetId ?? "Asset"
      const employeeName = employeeById.get(assignment.employeeId)?.name ?? "employee"

      if (assignment.status === "Returned") {
        return {
          id: `activity-assignment-${assignment.id}`,
          kind: "assignment",
          title: `${assetLabel} returned by ${employeeName}`,
          description: `${assignment.returnedDate ?? "Return recorded"}${
            assignment.missingAccessories ? ` · missing: ${assignment.missingAccessories}` : ""
          }`,
          timestamp: `${assignment.returnedDate ?? assignment.assignedDate}T15:00:00`,
          href: `/assets/${assignment.assetId}`,
        }
      }

      return {
        id: `activity-assignment-${assignment.id}`,
        kind: "assignment",
        title: `${assetLabel} assigned to ${employeeName}`,
        description: `Handed over on ${assignment.assignedDate}`,
        timestamp: `${assignment.assignedDate}T11:00:00`,
        href: `/assets/${assignment.assetId}`,
      }
    }),
    ...visitors
      .filter((visitor) => Boolean(visitor.checkIn))
      .map<ActivityEntry>((visitor) => {
        const host = employeeById.get(visitor.personToMeetEmployeeId)
        const hostName = host ? `${host.name} (${host.employeeId})` : "staff"
        return visitor.checkOut
          ? {
              id: `activity-visitor-${visitor.id}`,
              kind: "visitor",
              title: `${visitor.name} checked out`,
              description: `Meeting ${hostName} · ${visitor.purpose}`,
              timestamp: visitor.checkOut as string,
              href: "/reception/visitors",
            }
          : {
              id: `activity-visitor-${visitor.id}`,
              kind: "visitor",
              title: `${visitor.name} checked in`,
              description: `Meeting ${hostName} · ${visitor.purpose}`,
              timestamp: visitor.checkIn as string,
              href: "/reception/visitors",
            }
      }),
    ...parcels.map<ActivityEntry>((parcel) => ({
      id: `activity-parcel-${parcel.id}`,
      kind: "parcel",
      title: `${parcel.parcelId} received via ${parcel.courier}`,
      description: `From ${parcel.receivedFrom} · tracking ${parcel.trackingNumber}`,
      timestamp: `${parcel.date}T10:00:00`,
      href: "/reception/parcels",
    })),
  ]

  return entries
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, limit)
}
