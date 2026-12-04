export type RecordStatus = "Active" | "Inactive"

export interface Department {
  /** Internal record identifier. */
  id: string
  /** Display name, e.g. "Human Resources". */
  name: string
  /** Short code used on documents, e.g. "HR". */
  code: string
  description?: string
  status: RecordStatus
}

export type DepartmentInput = Omit<Department, "id">

/**
 * Employee totals for one department, derived from the employee directory
 * rather than stored, so the counts can never drift from the source data.
 */
export interface DepartmentEmployeeCounts {
  total: number
  active: number
  inactive: number
}
