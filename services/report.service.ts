import { ASSET_CONDITIONS, ASSET_STATUSES, PARCEL_STATUSES } from "@/lib/constants"
import { DateRange, DEFAULT_DATE_RANGE, isWithinDateRange } from "@/lib/date-range"
import { includesIgnoreCase, todayIso } from "@/lib/format"
import {
  countAssetsByStatus,
  filterAssets,
  getAssets,
  getTotalAssetValue,
} from "@/services/asset.service"
import {
  countAssignmentsByStatus,
  filterAssetAssignments,
  getAssetAssignments,
} from "@/services/assetAssignment.service"
import { getDepartments } from "@/services/department.service"
import { getDesignations } from "@/services/designation.service"
import {
  filterEmployees,
  getDepartmentEmployeeCounts,
  getDesignationEmployeeCounts,
  getEmployees,
} from "@/services/employee.service"
import { filterParcels, getParcels } from "@/services/parcel.service"
import { filterVisitors, getVisitorStats, getVisitors } from "@/services/visitor.service"
import type {
  Asset,
  AssetCategory,
  AssetCondition,
  AssetStatus,
  AssignmentStatus,
  DepartmentHeadcount,
  EmployeeStatus,
  MonthlyCount,
  ParcelStatus,
  RecordStatus,
  StatusBreakdown,
  VisitorStatus,
} from "@/types"

/* -------------------------------------------------------------------------- */
/*  Shared shapes                                                              */
/* -------------------------------------------------------------------------- */

export interface LabelledCount {
  id: string
  label: string
  count: number
}

/* -------------------------------------------------------------------------- */
/*  Employee report                                                            */
/* -------------------------------------------------------------------------- */

export interface EmployeeReport {
  total: number
  active: number
  inactive: number
  headcount: DepartmentHeadcount[]
  byStatus: StatusBreakdown<string>[]
  byDesignation: { designationId: string; designation: string; count: number }[]
  topDesignations: { designation: string; count: number }[]
  joinings: MonthlyCount[]
}

export interface EmployeeReportRow {
  id: string
  employeeId: string
  name: string
  departmentName: string
  designationName: string
  status: EmployeeStatus
  contactNo: string | null
  joiningDate?: string
}

export interface EmployeeReportFilters {
  search?: string
  departmentId?: string
  designationId?: string
  status?: EmployeeStatus | "All"
}

export async function getEmployeeReport(): Promise<EmployeeReport> {
  const [employees, departments, designations, deptCounts] = await Promise.all([
    getEmployees(),
    getDepartments(),
    getDesignations(),
    getDepartmentEmployeeCounts(),
  ])

  const byStatus = employees.reduce<Record<string, number>>((totals, employee) => {
    totals[employee.status] = (totals[employee.status] ?? 0) + 1
    return totals
  }, {})

  const perDesignation = employees.reduce<Record<string, number>>((totals, employee) => {
    totals[employee.designationId] = (totals[employee.designationId] ?? 0) + 1
    return totals
  }, {})

  const designationName = new Map(designations.map((item) => [item.id, item.name]))
  const byDesignation = Object.entries(perDesignation)
    .map(([designationId, count]) => ({
      designationId,
      designation: designationName.get(designationId) ?? "Unknown designation",
      count,
    }))
    .sort((a, b) => b.count - a.count || a.designation.localeCompare(b.designation))

  return {
    total: employees.length,
    active: employees.filter((employee) => employee.status === "Active").length,
    inactive: employees.filter((employee) => employee.status === "Inactive").length,
    headcount: departments
      .map((department) => ({
        departmentId: department.id,
        name: department.name,
        code: department.code,
        count: deptCounts[department.id]?.total ?? 0,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    byStatus: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
    byDesignation,
    topDesignations: byDesignation.slice(0, 6),
    joinings: buildMonthlySeries(
      employees
        .map((employee) => employee.joiningDate)
        .filter((date): date is string => Boolean(date)),
      6
    ),
  }
}

export async function getEmployeeReportRows(
  filters: EmployeeReportFilters = {}
): Promise<EmployeeReportRow[]> {
  const employees = await filterEmployees({
    search: filters.search,
    departmentId: filters.departmentId,
    designationId: filters.designationId,
    status: filters.status,
  })
  const [departments, designations] = await Promise.all([getDepartments(), getDesignations()])
  const departmentName = new Map(departments.map((item) => [item.id, item.name]))
  const designationName = new Map(designations.map((item) => [item.id, item.name]))

  return employees.map((employee) => ({
    id: employee.id,
    employeeId: employee.employeeId,
    name: employee.name,
    departmentName: departmentName.get(employee.departmentId) ?? "Unknown department",
    designationName: designationName.get(employee.designationId) ?? "Unknown designation",
    status: employee.status,
    contactNo: employee.contactNo,
    joiningDate: employee.joiningDate,
  }))
}

/* -------------------------------------------------------------------------- */
/*  Department report                                                          */
/* -------------------------------------------------------------------------- */

export interface DepartmentReport {
  totalDepartments: number
  activeDepartments: number
  totalEmployees: number
  activeEmployees: number
  inactiveEmployees: number
}

export interface DepartmentReportRow {
  id: string
  name: string
  code: string
  status: RecordStatus
  total: number
  active: number
  inactive: number
}

/** Reuses the single department counting implementation in the employee service. */
export async function getDepartmentReport(): Promise<DepartmentReport> {
  const [departments, counts] = await Promise.all([
    getDepartments(),
    getDepartmentEmployeeCounts(),
  ])
  const entries = Object.values(counts)
  return {
    totalDepartments: departments.length,
    activeDepartments: departments.filter((department) => department.status === "Active").length,
    totalEmployees: entries.reduce((total, entry) => total + entry.total, 0),
    activeEmployees: entries.reduce((total, entry) => total + entry.active, 0),
    inactiveEmployees: entries.reduce((total, entry) => total + entry.inactive, 0),
  }
}

export async function getDepartmentReportRows(filters: {
  search?: string
  status?: RecordStatus | "All"
} = {}): Promise<DepartmentReportRow[]> {
  const [departments, counts] = await Promise.all([
    getDepartments(),
    getDepartmentEmployeeCounts(),
  ])
  const { search, status } = filters
  return departments
    .filter((department) => {
      if (status && status !== "All" && department.status !== status) {
        return false
      }
      if (
        search &&
        search.trim() &&
        !includesIgnoreCase(department.name, search.trim()) &&
        !includesIgnoreCase(department.code, search.trim())
      ) {
        return false
      }
      return true
    })
    .map((department) => {
      const entry = counts[department.id] ?? { total: 0, active: 0, inactive: 0 }
      return {
        id: department.id,
        name: department.name,
        code: department.code,
        status: department.status,
        total: entry.total,
        active: entry.active,
        inactive: entry.inactive,
      }
    })
}

/* -------------------------------------------------------------------------- */
/*  Designation report                                                         */
/* -------------------------------------------------------------------------- */

export interface DesignationReport {
  totalDesignations: number
  totalEmployees: number
  activeEmployees: number
  inactiveEmployees: number
}

export interface DesignationReportRow {
  id: string
  name: string
  departmentId: string
  departmentName: string
  status: RecordStatus
  total: number
  active: number
  inactive: number
}

export async function getDesignationReport(): Promise<DesignationReport> {
  const [designations, counts] = await Promise.all([
    getDesignations(),
    getDesignationEmployeeCounts(),
  ])
  const values = Object.values(counts)
  return {
    totalDesignations: designations.length,
    totalEmployees: values.reduce((total, entry) => total + entry.total, 0),
    activeEmployees: values.reduce((total, entry) => total + entry.active, 0),
    inactiveEmployees: values.reduce((total, entry) => total + entry.inactive, 0),
  }
}

export async function getDesignationReportRows(filters: {
  search?: string
  departmentId?: string
} = {}): Promise<DesignationReportRow[]> {
  const [designations, counts, departments] = await Promise.all([
    getDesignations(),
    getDesignationEmployeeCounts(),
    getDepartments(),
  ])
  const departmentName = new Map(departments.map((item) => [item.id, item.name]))
  const { search, departmentId } = filters

  return designations
    .filter((designation) => {
      if (departmentId && departmentId !== "All" && designation.departmentId !== departmentId) {
        return false
      }
      if (
        search &&
        search.trim() &&
        !includesIgnoreCase(designation.name, search.trim()) &&
        !includesIgnoreCase(departmentName.get(designation.departmentId) ?? "", search.trim())
      ) {
        return false
      }
      return true
    })
    .map((designation) => {
      const value = counts[designation.id] ?? { total: 0, active: 0, inactive: 0 }
      return {
        id: designation.id,
        name: designation.name,
        departmentId: designation.departmentId,
        departmentName: departmentName.get(designation.departmentId) ?? "Unknown department",
        status: designation.status,
        total: value.total,
        active: value.active,
        inactive: value.inactive,
      }
    })
}

/* -------------------------------------------------------------------------- */
/*  Asset report                                                               */
/* -------------------------------------------------------------------------- */

export interface AssetCategoryReport {
  category: AssetCategory
  count: number
  value: number
}

export interface AssetsPerEmployeeReport {
  employeeId: string
  name: string
  employeeCode: string
  count: number
}

export interface AssetBrandReport {
  brand: string
  count: number
  value: number
}

export interface AssetReport {
  total: number
  totalValue: number
  available: number
  assigned: number
  repair: number
  retired: number
  byCategory: AssetCategoryReport[]
  byStatus: StatusBreakdown<string>[]
  byCondition: StatusBreakdown<string>[]
  byBrand: AssetBrandReport[]
  perEmployee: AssetsPerEmployeeReport[]
  assignmentCount: number
}

export interface AssetReportFilters {
  search?: string
  category?: AssetCategory | "All"
  status?: AssetStatus | "All"
  condition?: AssetCondition | "All"
  range?: DateRange
}

/** Reuses `filterAssets`; the date range narrows by purchase date when present. */
export async function getAssetInventoryRows(
  filters: AssetReportFilters = {}
): Promise<Asset[]> {
  const assets = await filterAssets({
    search: filters.search,
    category: filters.category,
    status: filters.status,
    condition: filters.condition,
  })
  const range = filters.range ?? DEFAULT_DATE_RANGE
  if (!range.from && !range.to) {
    return assets
  }
  return assets.filter((asset) => isWithinDateRange(asset.purchaseDate, range))
}

export async function getAssetReport(): Promise<AssetReport> {
  const [assets, statusCounts, assignmentCounts, assignments, employees] = await Promise.all([
    getAssets(),
    countAssetsByStatus(),
    countAssignmentsByStatus(),
    getAssetAssignments(),
    getEmployees(),
  ])

  const categoryTotals = assets.reduce<Record<string, { count: number; value: number }>>(
    (totals, asset) => {
      const entry = totals[asset.category] ?? { count: 0, value: 0 }
      entry.count += 1
      entry.value += asset.purchasePrice ?? 0
      totals[asset.category] = entry
      return totals
    },
    {}
  )

  const conditionCounts = assets.reduce<Record<string, number>>((totals, asset) => {
    totals[asset.condition] = (totals[asset.condition] ?? 0) + 1
    return totals
  }, {})

  const brandTotals = assets.reduce<Record<string, { count: number; value: number }>>(
    (totals, asset) => {
      const key = asset.brand.trim() || "Unspecified"
      const entry = totals[key] ?? { count: 0, value: 0 }
      entry.count += 1
      entry.value += asset.purchasePrice ?? 0
      totals[key] = entry
      return totals
    },
    {}
  )

  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const perEmployee = assignments
    .filter((assignment) => assignment.status === "Active")
    .reduce<Record<string, number>>((totals, assignment) => {
      totals[assignment.employeeId] = (totals[assignment.employeeId] ?? 0) + 1
      return totals
    }, {})

  return {
    total: assets.length,
    totalValue: assets.reduce((total, asset) => total + (asset.purchasePrice ?? 0), 0),
    available: statusCounts.Available,
    assigned: statusCounts.Assigned,
    repair: statusCounts.Repair,
    retired: statusCounts.Retired,
    byCategory: Object.entries(categoryTotals)
      .map<AssetCategoryReport>(([category, entry]) => ({
        category,
        count: entry.count,
        value: entry.value,
      }))
      .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category)),
    byStatus: ASSET_STATUSES.map((status) => ({
      status,
      count: statusCounts[status],
    })),
    byCondition: ASSET_CONDITIONS.map((condition) => ({
      status: condition,
      count: conditionCounts[condition] ?? 0,
    })),
    byBrand: Object.entries(brandTotals)
      .map<AssetBrandReport>(([brand, entry]) => ({
        brand,
        count: entry.count,
        value: entry.value,
      }))
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand)),
    perEmployee: Object.entries(perEmployee)
      .map<AssetsPerEmployeeReport>(([employeeId, count]) => {
        const employee = employeeById.get(employeeId)
        return {
          employeeId,
          name: employee?.name ?? "Unknown employee",
          employeeCode: employee?.employeeId ?? "—",
          count,
        }
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    assignmentCount: statusCounts.Assigned + assignmentCounts.Active,
  }
}

/* -------------------------------------------------------------------------- */
/*  Assignment report                                                          */
/* -------------------------------------------------------------------------- */

export interface AssignmentReportRow {
  id: string
  /** Internal `Asset.id`, used for drill-down links. */
  assetId: string
  /** Printed asset ID, e.g. "DE-LAP-001". */
  assetCode: string
  assetName: string
  category: AssetCategory
  /** Internal `Employee.id`, used for drill-down links. */
  employeeId: string
  employeeName: string
  employeeCode: string
  departmentId: string
  departmentName: string
  assignedDate: string
  returnedDate: string | null
  status: AssignmentStatus
  condition: AssetCondition
}

export interface AssignmentReportFilters {
  search?: string
  status?: AssignmentStatus | "All"
  employeeId?: string
  assetId?: string
  departmentId?: string
  range?: DateRange
}

export interface AssignmentReport {
  total: number
  active: number
  returned: number
  byDepartment: LabelledCount[]
  byEmployee: { employeeId: string; name: string; employeeCode: string; count: number }[]
  trend: MonthlyCount[]
}

export async function getAssignmentReport(): Promise<AssignmentReport> {
  const [assignments, counts, employees, departments] = await Promise.all([
    getAssetAssignments(),
    countAssignmentsByStatus(),
    getEmployees(),
    getDepartments(),
  ])

  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const departmentName = new Map(departments.map((department) => [department.id, department.name]))

  const active = assignments.filter((assignment) => assignment.status === "Active")

  const byDepartmentMap = active.reduce<Record<string, number>>((totals, assignment) => {
    const employee = employeeById.get(assignment.employeeId)
    const key = employee?.departmentId ?? "unknown"
    totals[key] = (totals[key] ?? 0) + 1
    return totals
  }, {})

  const byEmployeeMap = active.reduce<Record<string, number>>((totals, assignment) => {
    totals[assignment.employeeId] = (totals[assignment.employeeId] ?? 0) + 1
    return totals
  }, {})

  return {
    total: assignments.length,
    active: counts.Active,
    returned: counts.Returned,
    byDepartment: Object.entries(byDepartmentMap)
      .map<LabelledCount>(([id, count]) => ({
        id,
        label: departmentName.get(id) ?? "Unknown department",
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    byEmployee: Object.entries(byEmployeeMap)
      .map(([employeeId, count]) => {
        const employee = employeeById.get(employeeId)
        return {
          employeeId,
          name: employee?.name ?? "Unknown employee",
          employeeCode: employee?.employeeId ?? "—",
          count,
        }
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    trend: buildMonthlySeries(
      assignments.map((assignment) => assignment.assignedDate),
      6
    ),
  }
}

export async function getAssignmentReportRows(
  filters: AssignmentReportFilters = {}
): Promise<AssignmentReportRow[]> {
  const base = await filterAssetAssignments({
    search: filters.search,
    status: filters.status,
    employeeId: filters.employeeId,
    assetId: filters.assetId,
  })
  const [assets, employees, departments] = await Promise.all([
    getAssets(),
    getEmployees(),
    getDepartments(),
  ])
  const assetById = new Map(assets.map((asset) => [asset.id, asset]))
  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const departmentName = new Map(departments.map((department) => [department.id, department.name]))
  const range = filters.range ?? DEFAULT_DATE_RANGE

  return base
    .filter((assignment) => {
      const employee = employeeById.get(assignment.employeeId)
      if (
        filters.departmentId &&
        filters.departmentId !== "All" &&
        employee?.departmentId !== filters.departmentId
      ) {
        return false
      }
      return isWithinDateRange(assignment.assignedDate, range)
    })
    .map((assignment) => {
      const asset = assetById.get(assignment.assetId)
      const employee = employeeById.get(assignment.employeeId)
      return {
        id: assignment.id,
        assetId: assignment.assetId,
        assetCode: asset?.assetId ?? "—",
        assetName: asset ? `${asset.brand} ${asset.model}`.trim() : "Unknown asset",
        category: asset?.category ?? "Other",
        employeeId: assignment.employeeId,
        employeeName: employee?.name ?? "Unknown employee",
        employeeCode: employee?.employeeId ?? "—",
        departmentId: employee?.departmentId ?? "unknown",
        departmentName: employee?.departmentId
          ? departmentName.get(employee.departmentId) ?? "Unknown department"
          : "Unknown department",
        assignedDate: assignment.assignedDate,
        returnedDate: assignment.returnedDate ?? null,
        status: assignment.status,
        condition: assignment.condition,
      }
    })
}

/* -------------------------------------------------------------------------- */
/*  Visitor report                                                             */
/* -------------------------------------------------------------------------- */

export interface VisitorReportRow {
  id: string
  visitorId: string
  name: string
  phone: string
  cnic: string
  purpose: string
  /** Internal `Employee.id` of the host. */
  employeeId: string
  employeeName: string
  employeeCode: string
  departmentId: string
  departmentName: string
  checkIn: string | null
  checkOut: string | null
  status: VisitorStatus
}

export interface VisitorReportFilters {
  search?: string
  status?: VisitorStatus | "All"
  departmentId?: string
  personToMeetEmployeeId?: string
  range?: DateRange
}

export interface DatedCount {
  date: string
  label: string
  count: number
}

export interface VisitorReport {
  total: number
  expected: number
  inside: number
  left: number
  today: number
  byDepartment: LabelledCount[]
  byHost: { employeeId: string; name: string; employeeCode: string; count: number }[]
  byPurpose: LabelledCount[]
  trend: DatedCount[]
}

export async function getVisitorReport(): Promise<VisitorReport> {
  const [stats, visitors, employees, departments] = await Promise.all([
    getVisitorStats(),
    getVisitors(),
    getEmployees(),
    getDepartments(),
  ])
  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const departmentName = new Map(departments.map((department) => [department.id, department.name]))

  const byDepartmentMap = visitors.reduce<Record<string, number>>((totals, visitor) => {
    const employee = employeeById.get(visitor.personToMeetEmployeeId)
    const key = employee?.departmentId ?? "unknown"
    totals[key] = (totals[key] ?? 0) + 1
    return totals
  }, {})

  const byHostMap = visitors.reduce<Record<string, number>>((totals, visitor) => {
    totals[visitor.personToMeetEmployeeId] = (totals[visitor.personToMeetEmployeeId] ?? 0) + 1
    return totals
  }, {})

  const byPurposeMap = visitors.reduce<Record<string, number>>((totals, visitor) => {
    const key = visitor.purpose || "Unspecified"
    totals[key] = (totals[key] ?? 0) + 1
    return totals
  }, {})

  return {
    ...stats,
    byPurpose: Object.entries(byPurposeMap)
      .map<LabelledCount>(([label, count]) => ({ id: label, label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    trend: buildDailySeries(
      visitors.map((visitor) => visitor.checkIn).filter((value): value is string => Boolean(value)),
      7
    ),
    byDepartment: Object.entries(byDepartmentMap)
      .map<LabelledCount>(([id, count]) => ({
        id,
        label: departmentName.get(id) ?? "Unknown department",
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    byHost: Object.entries(byHostMap)
      .map(([employeeId, count]) => {
        const employee = employeeById.get(employeeId)
        return {
          employeeId,
          name: employee?.name ?? "Unknown employee",
          employeeCode: employee?.employeeId ?? "—",
          count,
        }
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  }
}

export async function getVisitorReportRows(
  filters: VisitorReportFilters = {}
): Promise<VisitorReportRow[]> {
  const base = await filterVisitors({
    search: filters.search,
    status: filters.status,
    departmentId: filters.departmentId,
    personToMeetEmployeeId: filters.personToMeetEmployeeId,
  })
  const [employees, departments] = await Promise.all([getEmployees(), getDepartments()])
  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const departmentName = new Map(departments.map((department) => [department.id, department.name]))
  const range = filters.range ?? DEFAULT_DATE_RANGE

  return base
    .filter((visitor) => isWithinDateRange(visitor.checkIn, range))
    .map((visitor) => {
      const employee = employeeById.get(visitor.personToMeetEmployeeId)
      return {
        id: visitor.id,
        visitorId: visitor.visitorId,
        name: visitor.name,
        phone: visitor.phone,
        cnic: visitor.cnic,
        purpose: visitor.purpose,
        employeeId: visitor.personToMeetEmployeeId,
        employeeName: employee?.name ?? "Unknown employee",
        employeeCode: employee?.employeeId ?? "—",
        departmentId: employee?.departmentId ?? "unknown",
        departmentName: employee?.departmentId
          ? departmentName.get(employee.departmentId) ?? "Unknown department"
          : "Unknown department",
        checkIn: visitor.checkIn,
        checkOut: visitor.checkOut,
        status: visitor.status,
      }
    })
}

/* -------------------------------------------------------------------------- */
/*  Parcel report                                                              */
/* -------------------------------------------------------------------------- */

export interface ParcelReportRow {
  id: string
  parcelId: string
  date: string
  courier: string
  trackingNumber: string
  receivedFrom: string
  receivedForEmployeeId: string | null
  recipientName: string
  departmentId: string | null
  departmentName: string
  status: ParcelStatus
}

export interface ParcelReportFilters {
  search?: string
  status?: ParcelStatus | "All"
  departmentId?: string
  range?: DateRange
}

export interface ParcelReport {
  total: number
  today: number
  received: number
  delivered: number
  returned: number
  byStatus: StatusBreakdown<ParcelStatus>[]
  byCourier: { courier: string; count: number }[]
  byDepartment: LabelledCount[]
  trend: DatedCount[]
}

export async function getParcelReport(): Promise<ParcelReport> {
  const [parcels, departments] = await Promise.all([getParcels(), getDepartments()])
  const today = todayIso()
  const departmentName = new Map(departments.map((department) => [department.id, department.name]))

  const courierCounts = parcels.reduce<Record<string, number>>((totals, parcel) => {
    totals[parcel.courier] = (totals[parcel.courier] ?? 0) + 1
    return totals
  }, {})

  const departmentCounts = parcels.reduce<Record<string, number>>((totals, parcel) => {
    const key = parcel.departmentId ?? "unrouted"
    totals[key] = (totals[key] ?? 0) + 1
    return totals
  }, {})

  const statusCounts = PARCEL_STATUSES.map((status) => ({
    status,
    count: parcels.filter((parcel) => parcel.status === status).length,
  }))
  const countOf = (status: ParcelStatus) =>
    statusCounts.find((entry) => entry.status === status)?.count ?? 0

  return {
    total: parcels.length,
    today: parcels.filter((parcel) => parcel.date === today).length,
    received: countOf("Received"),
    delivered: countOf("Delivered"),
    returned: countOf("Returned"),
    byStatus: statusCounts,
    trend: buildDailySeries(
      parcels.map((parcel) => parcel.date),
      7
    ),
    byCourier: Object.entries(courierCounts)
      .map(([courier, count]) => ({ courier, count }))
      .sort((a, b) => b.count - a.count || a.courier.localeCompare(b.courier)),
    byDepartment: Object.entries(departmentCounts)
      .map<LabelledCount>(([id, count]) => ({
        id,
        label: departmentName.get(id) ?? "Unrouted",
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
  }
}

export async function getParcelReportRows(
  filters: ParcelReportFilters = {}
): Promise<ParcelReportRow[]> {
  const base = await filterParcels({
    search: filters.search,
    status: filters.status,
    departmentId: filters.departmentId,
  })
  const [employees, departments] = await Promise.all([getEmployees(), getDepartments()])
  const employeeById = new Map(employees.map((employee) => [employee.id, employee]))
  const departmentName = new Map(departments.map((department) => [department.id, department.name]))
  const range = filters.range ?? DEFAULT_DATE_RANGE

  return base
    .filter((parcel) => isWithinDateRange(parcel.date, range))
    .map((parcel) => {
      const recipient = parcel.receivedForEmployeeId
        ? employeeById.get(parcel.receivedForEmployeeId)
        : undefined
      return {
        id: parcel.id,
        parcelId: parcel.parcelId,
        date: parcel.date,
        courier: parcel.courier,
        trackingNumber: parcel.trackingNumber,
        receivedFrom: parcel.receivedFrom,
        receivedForEmployeeId: parcel.receivedForEmployeeId,
        recipientName: recipient?.name ?? "—",
        departmentId: parcel.departmentId,
        departmentName: parcel.departmentId
          ? departmentName.get(parcel.departmentId) ?? "Unknown department"
          : "Unrouted",
        status: parcel.status,
      }
    })
}

/* -------------------------------------------------------------------------- */
/*  Reception report (kept for the overview trend)                             */
/* -------------------------------------------------------------------------- */

export interface ReceptionTrendPoint {
  date: string
  visitors: number
  parcels: number
}

export interface ReceptionReport {
  totalVisitors: number
  totalParcels: number
  trend: ReceptionTrendPoint[]
  byCourier: { courier: string; count: number }[]
}

export async function getReceptionReport(days = 7): Promise<ReceptionReport> {
  const [visitors, parcels] = await Promise.all([getVisitors(), getParcels()])

  const trend: ReceptionTrendPoint[] = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const isoDate = date.toISOString().slice(0, 10)
    trend.push({
      date: isoDate,
      visitors: visitors.filter((visitor) => visitor.checkIn?.startsWith(isoDate)).length,
      parcels: parcels.filter((parcel) => parcel.date === isoDate).length,
    })
  }

  const courierCounts = parcels.reduce<Record<string, number>>((totals, parcel) => {
    totals[parcel.courier] = (totals[parcel.courier] ?? 0) + 1
    return totals
  }, {})

  return {
    totalVisitors: visitors.length,
    totalParcels: parcels.length,
    trend,
    byCourier: Object.entries(courierCounts)
      .map(([courier, count]) => ({ courier, count }))
      .sort((a, b) => b.count - a.count || a.courier.localeCompare(b.courier)),
  }
}

/* -------------------------------------------------------------------------- */
/*  Reports overview                                                           */
/* -------------------------------------------------------------------------- */

export interface ReportsOverview {
  employees: {
    total: number
    active: number
    inactive: number
    departments: number
    designations: number
  }
  assets: {
    total: number
    totalValue: number
    available: number
    assigned: number
    repair: number
    retired: number
  }
  assignments: { total: number; active: number; returned: number }
  visitors: { total: number; today: number; inside: number; expected: number }
  parcels: { total: number; today: number; pending: number; delivered: number }
}

export async function getReportsOverview(): Promise<ReportsOverview> {
  const [
    employees,
    assetStatus,
    assetValue,
    assignmentCounts,
    visitorStats,
    parcelReport,
  ] = await Promise.all([
    getEmployeeReport(),
    countAssetsByStatus(),
    getTotalAssetValue(),
    countAssignmentsByStatus(),
    getVisitorStats(),
    getParcelReport(),
  ])

  const totalAssets = Object.values(assetStatus).reduce((total, count) => total + count, 0)
  const delivered =
    parcelReport.byStatus.find((entry) => entry.status === "Delivered")?.count ?? 0
  const pending = parcelReport.byStatus.find((entry) => entry.status === "Pending")?.count ?? 0

  return {
    employees: {
      total: employees.total,
      active: employees.active,
      inactive: employees.inactive,
      departments: employees.headcount.length,
      designations: employees.byDesignation.length,
    },
    assets: {
      total: totalAssets,
      totalValue: assetValue,
      available: assetStatus.Available,
      assigned: assetStatus.Assigned,
      repair: assetStatus.Repair,
      retired: assetStatus.Retired,
    },
    assignments: {
      total: assignmentCounts.Active + assignmentCounts.Returned,
      active: assignmentCounts.Active,
      returned: assignmentCounts.Returned,
    },
    visitors: {
      total: visitorStats.total,
      today: visitorStats.today,
      inside: visitorStats.inside,
      expected: visitorStats.expected,
    },
    parcels: {
      total: parcelReport.total,
      today: parcelReport.today,
      pending,
      delivered,
    },
  }
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Last `months` months ending with the current one, oldest first. */
function buildMonthlySeries(values: string[], months: number): MonthlyCount[] {
  const counts = new Map<string, number>()
  for (const value of values) {
    const key = value.slice(0, 7)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  const series: MonthlyCount[] = []
  const cursor = new Date()
  cursor.setDate(1)

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const point = new Date(cursor.getFullYear(), cursor.getMonth() - offset, 1)
    const key = `${point.getFullYear()}-${String(point.getMonth() + 1).padStart(2, "0")}`
    series.push({
      month: key,
      label: point.toLocaleDateString("en-GB", { month: "short" }),
      count: counts.get(key) ?? 0,
    })
  }

  return series
}

/** Last `days` days ending today, oldest first. */
function buildDailySeries(values: string[], days: number): DatedCount[] {
  const counts = new Map<string, number>()
  for (const value of values) {
    const key = value.slice(0, 10)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  const series: DatedCount[] = []
  const today = new Date()

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const point = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset)
    const key = `${point.getFullYear()}-${String(point.getMonth() + 1).padStart(2, "0")}-${String(
      point.getDate()
    ).padStart(2, "0")}`
    series.push({
      date: key,
      label: point.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
      count: counts.get(key) ?? 0,
    })
  }

  return series
}