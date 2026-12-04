import { includesIgnoreCase } from "@/lib/format"
import {
  getDesignationEmployeeCounts,
  getEmployeesByDesignation,
} from "@/services/employee.service"
import { designationStore, departmentStore, employeeStore } from "@/services/stores"
import type {
  Designation,
  DesignationEmployeeCounts,
  DesignationInput,
  Employee,
  SelectOption,
} from "@/types"

export async function getDesignations(): Promise<Designation[]> {
  const all = await designationStore.list()
  return [...all].sort((a, b) => a.name.localeCompare(b.name))
}

export async function getActiveDesignations(): Promise<Designation[]> {
  return (await getDesignations()).filter((designation) => designation.status === "Active")
}

export async function getDesignationById(id: string): Promise<Designation | null> {
  return designationStore.get(id)
}

export async function getDesignationsByDepartment(
  departmentId: string
): Promise<Designation[]> {
  return (await getDesignations()).filter(
    (designation) => designation.departmentId === departmentId
  )
}

export async function filterDesignations(filters: {
  search?: string
  departmentId?: string
}): Promise<Designation[]> {
  const { search, departmentId } = filters
  const base = await getDesignations()

  return base.filter((designation) => {
    if (departmentId && departmentId !== "All" && designation.departmentId !== departmentId) {
      return false
    }
    if (search && search.trim() && !includesIgnoreCase(designation.name, search.trim())) {
      return false
    }
    return true
  })
}

export async function searchDesignations(term: string): Promise<Designation[]> {
  const query = term.trim()
  if (!query) {
    return getDesignations()
  }
  const departments = await departmentStore.list()
  const departmentNameById = new Map(
    departments.map((department) => [department.id, department.name])
  )
  return (await getDesignations()).filter((designation) =>
    [designation.name, departmentNameById.get(designation.departmentId) ?? ""].some((field) =>
      includesIgnoreCase(field, query)
    )
  )
}

export async function getDesignationOptions(
  filters?: { search?: string; departmentId?: string }
): Promise<SelectOption[]> {
  const designations = await filterDesignations(filters ?? {})
  return designations.map((designation) => ({ label: designation.name, value: designation.id }))
}

/**
 * Per-designation employee totals for the list screen. Re-exported from the
 * employee service so there is exactly one counting implementation in the app.
 */
export { getDesignationEmployeeCounts }

/** Employee totals (total/active/inactive) for a single designation. */
export async function getDesignationEmployeeCount(
  designationId: string
): Promise<DesignationEmployeeCounts> {
  const counts = await getDesignationEmployeeCounts()
  return counts[designationId] ?? { total: 0, active: 0, inactive: 0 }
}

/** Employees holding a designation, in the directory's source order. */
export async function getDesignationEmployees(designationId: string): Promise<Employee[]> {
  return getEmployeesByDesignation(designationId)
}

export async function isDesignationNameTaken(
  departmentId: string,
  name: string,
  exceptId?: string
): Promise<boolean> {
  const normalized = name.trim().toLowerCase()
  const existing = await getDesignationsByDepartment(departmentId)
  return existing.some(
    (designation) =>
      designation.id !== exceptId && designation.name.toLowerCase() === normalized
  )
}

/** Guards against a department id that does not exist in `data/departments.ts`. */
async function assertDepartmentExists(departmentId: string): Promise<void> {
  const department = await departmentStore.get(departmentId)
  if (!department) {
    throw new Error("Choose a valid department for this designation.")
  }
}

export async function createDesignation(input: DesignationInput): Promise<Designation> {
  await assertDepartmentExists(input.departmentId)
  if (await isDesignationNameTaken(input.departmentId, input.name)) {
    throw new Error(`"${input.name}" already exists in this department.`)
  }
  return designationStore.create(input)
}

export async function updateDesignation(
  id: string,
  input: DesignationInput
): Promise<Designation> {
  await assertDepartmentExists(input.departmentId)
  if (await isDesignationNameTaken(input.departmentId, input.name, id)) {
    throw new Error(`"${input.name}" already exists in this department.`)
  }
  return designationStore.update(id, input)
}

export async function deleteDesignation(id: string): Promise<void> {
  const employees = await employeeStore.list()
  const linked = employees.filter((employee) => employee.designationId === id)
  if (linked.length > 0) {
    throw new Error(
      `This designation is still assigned to ${linked.length} employee(s). Update them first.`
    )
  }
  await designationStore.remove(id)
}
