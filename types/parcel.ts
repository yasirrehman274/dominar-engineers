export type ParcelStatus = "Pending" | "Received" | "Delivered" | "Returned"

export interface Parcel {
  id: string
  /** Manually assigned parcel ID, e.g. "DE-PCL-001". Never auto-generated. */
  parcelId: string
  /** ISO date string the parcel was logged. */
  date: string
  /** Courier company name. */
  courier: string
  trackingNumber: string
  /** Sender name as written on the parcel. */
  receivedFrom: string
  /** Intended recipient, references `Employee.id`. */
  receivedForEmployeeId: string | null
  /** Routed department, references `Department.id`. */
  departmentId: string | null
  /** Reception staff who logged the parcel, references `Employee.id`. */
  receivedByEmployeeId: string | null
  status: ParcelStatus
  remarks?: string
}

export type ParcelInput = Omit<Parcel, "id">

export interface ParcelFilters {
  search?: string
  status?: ParcelStatus | "All"
  departmentId?: string
}
