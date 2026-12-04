/** Key availability for a vehicle, derived from its open key handover. */
export type VehicleKeyStatus = "Available" | "Issued"

/** One key handover. Kept after return so the vehicle keeps its full history. */
export type KeyHandoverStatus = "Active" | "Returned"

export interface Vehicle {
  /** Internal record identifier. */
  id: string
  /** Auto-generated display ID, e.g. "VEH-0001". Never entered by the user. */
  vehicleId: string
  name: string
  /** Registration / plate number, e.g. "ARL 978". Unique across vehicles. */
  registrationNumber: string
  /** Key tag or key number, e.g. "50207" or "Smile". */
  keyNumber: string
}

export type VehicleInput = Omit<Vehicle, "id" | "vehicleId">

/** One record per key handover, referenced by the vehicle and the employee. */
export interface VehicleKeyHandover {
  id: string
  /** References `Vehicle.id` (internal), not the printed vehicle ID. */
  vehicleId: string
  /** References `Employee.id` (internal). */
  employeeId: string
  /** ISO date string. */
  givenDate: string
  /** ISO date string, set once the key comes back. */
  returnedDate?: string | null
  status: KeyHandoverStatus
  remarks?: string | null
  returnRemarks?: string | null
}

export type VehicleKeyHandoverInput = Pick<
  VehicleKeyHandover,
  "vehicleId" | "employeeId" | "givenDate"
> & {
  remarks?: string | null
}

export interface VehicleKeyReturnInput {
  returnedDate: string
  remarks?: string | null
}

/** One odometer reading per vehicle per day. */
export interface VehicleReading {
  id: string
  vehicleId: string
  /** ISO date string. */
  date: string
  previousReading: number
  currentReading: number
  /** Distance travelled, derived as `currentReading - previousReading`. */
  distance: number
  recordedBy: string
  notes?: string | null
}

export type VehicleReadingInput = Pick<
  VehicleReading,
  "vehicleId" | "date" | "previousReading" | "currentReading" | "recordedBy"
> & {
  notes?: string | null
}

/** Aggregated vehicle totals for the list summary cards. */
export interface VehicleStats {
  total: number
  /** Vehicles whose key is currently available. */
  available: number
  /** Number of active key handovers (keys currently with employees). */
  keysHeld: number
  /** Vehicles whose key is currently issued. */
  keysIssued: number
  /** Sum of every recorded reading distance. */
  totalDistance: number
}

export interface VehicleFilters {
  search?: string
  name?: string | "All"
  keyStatus?: VehicleKeyStatus | "All"
}
