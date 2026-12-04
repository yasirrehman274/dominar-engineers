export type EmployeeStatus = "Active" | "Inactive"

export interface Employee {
  /** Internal record identifier, never shown to users. */
  id: string
  /**
   * Printed EMP ID taken verbatim from the source directory, e.g. "101".
   * Never auto-generated and NOT unique across departments, so it is never
   * used as a key — `id` is.
   */
  employeeId: string
  name: string
  /** Owning department, references `Department.id`. */
  departmentId: string
  /** Job title, references `Designation.id`. */
  designationId: string
  /** Contact number exactly as supplied; `null` when the source left it blank. */
  contactNo: string | null
  status: EmployeeStatus
  /** Fields below are not present in the supplied directory and stay unset. */
  email?: string
  /** Computerised National Identity Card number. */
  cnic?: string
  address?: string
  /** ISO date string, e.g. "2026-01-10". */
  joiningDate?: string
  remarks?: string
}

export type EmployeeInput = Omit<Employee, "id">

export interface EmployeeFilters {
  search?: string
  departmentId?: string
  designationId?: string
  status?: EmployeeStatus | "All"
}
