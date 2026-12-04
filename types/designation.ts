import type { RecordStatus } from "@/types/department"

export interface Designation {
  /** Internal record identifier. */
  id: string
  name: string
  /** Owning department, references `Department.id`. */
  departmentId: string
  status: RecordStatus
}

export type DesignationInput = Omit<Designation, "id">

/**
 * Employee totals for one designation, derived from the employee directory
 * rather than stored, so the counts can never drift from the source data.
 */
export interface DesignationEmployeeCounts {
  total: number
  active: number
  inactive: number
}
