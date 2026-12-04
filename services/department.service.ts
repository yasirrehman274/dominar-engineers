import { includesIgnoreCase } from "@/lib/format"
import {
  getDepartmentEmployeeCounts,
  getEmployeesByDepartment,
} from "@/services/employee.service"
import { departmentStore, employeeStore } from "@/services/stores"
import type {
  Department,
  DepartmentEmployeeCounts,
  DepartmentInput,
  Employee,
  SelectOption,
} from "@/types"

export async function getDepartments(): Promise<Department[]> {
  const all = await departmentStore.list()
  return [...all].sort((a, b) => a.name.localeCompare(b.name))
}

export async function getActiveDepartments(): Promise<Department[]> {
  return (await getDepartments()).filter((department) => department.status === "Active")
}

export async function getDepartmentById(id: string): Promise<Department | null> {
  return departmentStore.get(id)
}

export async function searchDepartments(term: string): Promise<Department[]> {
  const query = term.trim()
  if (!query) {
    return getDepartments()
  }
  return (await getDepartments()).filter((department) =>
    [department.name, department.code].some((field) => includesIgnoreCase(field, query))
  )
}

export async function getDepartmentOptions(departments?: Department[]): Promise<SelectOption[]> {
  const list = departments ?? (await getDepartments())
  return list.map((department) => ({
    label: department.name,
    value: department.id,
    description: department.code,
  }))
}

/**
 * Per-department employee totals for the list screen. Re-exported from the
 * employee service so there is exactly one counting implementation in the app.
 */
export { getDepartmentEmployeeCounts }

/** Employee totals (total/active/inactive) for a single department. */
export async function getDepartmentEmployeeCount(
  departmentId: string
): Promise<DepartmentEmployeeCounts> {
  const counts = await getDepartmentEmployeeCounts()
  return counts[departmentId] ?? { total: 0, active: 0, inactive: 0 }
}

/** Employees belonging to a department, in the directory's source order. */
export async function getDepartmentEmployees(departmentId: string): Promise<Employee[]> {
  return getEmployeesByDepartment(departmentId)
}

export async function isDepartmentCodeTaken(
  code: string,
  exceptId?: string
): Promise<boolean> {
  const normalized = code.trim().toLowerCase()
  const all = await getDepartments()
  return all.some(
    (department) => department.id !== exceptId && department.code.toLowerCase() === normalized
  )
}

export async function createDepartment(input: DepartmentInput): Promise<Department> {
  if (await isDepartmentCodeTaken(input.code)) {
    throw new Error(`Department code "${input.code}" is already in use.`)
  }
  return departmentStore.create(input)
}

export async function updateDepartment(
  id: string,
  input: DepartmentInput
): Promise<Department> {
  if (await isDepartmentCodeTaken(input.code, id)) {
    throw new Error(`Department code "${input.code}" is already in use.`)
  }
  return departmentStore.update(id, input)
}

export async function deleteDepartment(id: string): Promise<void> {
  const employees = await employeeStore.list()
  const linked = employees.filter((employee) => employee.departmentId === id)
  if (linked.length > 0) {
    throw new Error(
      `This department still has ${linked.length} employee(s). Move them to another department first.`
    )
  }
  await departmentStore.remove(id)
}
