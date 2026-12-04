import { includesIgnoreCase } from "@/lib/format"
import { assignmentStore, departmentStore, designationStore, employeeStore } from "@/services/stores"
import type {
  DepartmentEmployeeCounts,
  DesignationEmployeeCounts,
  Employee,
  EmployeeFilters,
  EmployeeInput,
  EmployeeStatus,
  SelectOption,
} from "@/types"

/**
 * Returns the directory in its source order (department, then the serial
 * number from the supplied Excel). `employeeId` is deliberately not sorted:
 * it is a printed reference, not a sequence, and it repeats across
 * departments.
 */
export async function getEmployees(): Promise<Employee[]> {
  return employeeStore.list()
}

export async function getEmployeeById(id: string): Promise<Employee | null> {
  return employeeStore.get(id)
}

export async function getEmployeeCount(): Promise<number> {
  return (await employeeStore.list()).length
}

export async function getActiveEmployeeCount(): Promise<number> {
  return (await getEmployeesByStatus("Active")).length
}

export async function getEmployeesByDepartment(departmentId: string): Promise<Employee[]> {
  return (await getEmployees()).filter((employee) => employee.departmentId === departmentId)
}

export async function getEmployeesByDesignation(designationId: string): Promise<Employee[]> {
  return (await getEmployees()).filter(
    (employee) => employee.designationId === designationId
  )
}

export async function getEmployeesByStatus(status: EmployeeStatus): Promise<Employee[]> {
  return (await getEmployees()).filter((employee) => employee.status === status)
}

export async function getActiveEmployees(): Promise<Employee[]> {
  return getEmployeesByStatus("Active")
}

/** Every field the directory can be searched by, including related records. */
async function searchableFields(employee: Employee): Promise<string[]> {
  const [department, designation] = await Promise.all([
    departmentStore.get(employee.departmentId),
    designationStore.get(employee.designationId),
  ])
  return [
    employee.employeeId,
    employee.name,
    employee.contactNo ?? "",
    employee.email ?? "",
    employee.cnic ?? "",
    department?.name ?? "",
    designation?.name ?? "",
  ]
}

export async function searchEmployees(term: string): Promise<Employee[]> {
  const query = term.trim()
  if (!query) {
    return getEmployees()
  }
  const all = await getEmployees()
  const matches = await Promise.all(
    all.map(async (employee) =>
      (await searchableFields(employee)).some((field) => includesIgnoreCase(field, query))
    )
  )
  return all.filter((_, index) => matches[index])
}

export async function filterEmployees(filters: EmployeeFilters): Promise<Employee[]> {
  const { search, departmentId, designationId, status } = filters
  const base = await getEmployees()

  const narrowed = base.filter((employee) => {
    if (departmentId && departmentId !== "All" && employee.departmentId !== departmentId) {
      return false
    }
    if (designationId && designationId !== "All" && employee.designationId !== designationId) {
      return false
    }
    if (status && status !== "All" && employee.status !== status) {
      return false
    }
    return true
  })

  const term = search?.trim()
  if (!term) {
    return narrowed
  }
  const matches = await Promise.all(
    narrowed.map(async (employee) =>
      (await searchableFields(employee)).some((field) => includesIgnoreCase(field, term))
    )
  )
  return narrowed.filter((_, index) => matches[index])
}

export async function getEmployeeOptions(employees?: Employee[]): Promise<SelectOption[]> {
  const list = employees ?? (await getEmployees())
  return list.map((employee) => ({
    label: `${employee.name} (${employee.employeeId})`,
    value: employee.id,
    description: employee.contactNo ?? undefined,
  }))
}

/**
 * Employee totals per department id, split by status. This is the single
 * source of truth for every department count in the app (departments list,
 * department detail, dashboard and reports), so the numbers can never diverge.
 */
export async function getDepartmentEmployeeCounts(): Promise<
  Record<string, DepartmentEmployeeCounts>
> {
  const all = await getEmployees()
  return all.reduce<Record<string, DepartmentEmployeeCounts>>((totals, employee) => {
    const current = totals[employee.departmentId] ?? { total: 0, active: 0, inactive: 0 }
    current.total += 1
    if (employee.status === "Active") {
      current.active += 1
    } else {
      current.inactive += 1
    }
    totals[employee.departmentId] = current
    return totals
  }, {})
}

/**
 * Employee totals per designation id, split by status. This is the single
 * source of truth for every designation count in the app (designations list,
 * designation detail and reports), matching the department counting logic.
 */
export async function getDesignationEmployeeCounts(): Promise<
  Record<string, DesignationEmployeeCounts>
> {
  const all = await getEmployees()
  return all.reduce<Record<string, DesignationEmployeeCounts>>((totals, employee) => {
    const current = totals[employee.designationId] ?? { total: 0, active: 0, inactive: 0 }
    current.total += 1
    if (employee.status === "Active") {
      current.active += 1
    } else {
      current.inactive += 1
    }
    totals[employee.designationId] = current
    return totals
  }, {})
}

/** Total headcount per department id, derived from the counts above. */
export async function countEmployeesByDepartment(): Promise<Record<string, number>> {
  const counts = await getDepartmentEmployeeCounts()
  return Object.fromEntries(
    Object.entries(counts).map(([departmentId, entry]) => [departmentId, entry.total])
  )
}

export async function createEmployee(input: EmployeeInput): Promise<Employee> {
  return employeeStore.create(input)
}

export async function updateEmployee(
  id: string,
  input: EmployeeInput
): Promise<Employee> {
  return employeeStore.update(id, input)
}

export async function deleteEmployee(id: string): Promise<void> {
  const assignments = await assignmentStore.list()
  const held = assignments.filter(
    (assignment) => assignment.employeeId === id && assignment.status === "Active"
  )
  if (held.length > 0) {
    throw new Error(
      `This employee still holds ${held.length} assigned asset(s). Return them before deleting.`
    )
  }
  await employeeStore.remove(id)
}
