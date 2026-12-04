export type VisitorStatus = "Expected" | "Inside" | "Left"

export interface Visitor {
  id: string
  /** Manually assigned visitor ID, e.g. "DE-VIS-001". Never auto-generated. */
  visitorId: string
  name: string
  /** Computerised National Identity Card number. */
  cnic: string
  phone: string
  /** Employee the visitor is here to see, references `Employee.id`. */
  personToMeetEmployeeId: string
  purpose: string
  /** ISO date-time string, empty while the visitor is only expected. */
  checkIn: string | null
  /** ISO date-time string, empty until the visitor leaves. */
  checkOut: string | null
  status: VisitorStatus
  remarks?: string
}

export type VisitorInput = Omit<Visitor, "id" | "checkOut" | "status">

export interface VisitorFilters {
  search?: string
  status?: VisitorStatus | "All"
  /** ISO date string used to restrict the list to a single day. */
  date?: string
  /** Restrict to visitors hosted by a member of this department. */
  departmentId?: string
  /** Restrict to visitors meeting one specific employee. */
  personToMeetEmployeeId?: string
}

/** Counters shown on the reception screens, always derived from the records. */
export interface VisitorStats {
  total: number
  expected: number
  inside: number
  left: number
  /** Visitors who checked in today. */
  today: number
}
