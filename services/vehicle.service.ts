import { includesIgnoreCase } from "@/lib/format"
import {
  employeeStore,
  vehicleKeyHandoverStore,
  vehicleReadingStore,
  vehicleStore,
} from "@/services/stores"
import type {
  Vehicle,
  VehicleFilters,
  VehicleInput,
  VehicleKeyHandover,
  VehicleKeyHandoverInput,
  VehicleKeyReturnInput,
  VehicleKeyStatus,
  VehicleReading,
  VehicleReadingInput,
  VehicleStats,
} from "@/types"

/** Canonical registration format used for storage and duplicate checks. */
export function normalizeRegistration(value: string): string {
  return value.trim().replace(/\s+/g, " ").toUpperCase()
}

export async function getVehicles(): Promise<Vehicle[]> {
  const all = await vehicleStore.list()
  return [...all].sort((a, b) => a.registrationNumber.localeCompare(b.registrationNumber))
}

export async function getVehicleById(id: string): Promise<Vehicle | null> {
  return vehicleStore.get(id)
}

/** Next sequential display ID, e.g. `VEH-0005`. */
function nextVehicleId(vehicles: Vehicle[]): string {
  const highest = vehicles.reduce((max, vehicle) => {
    const numeric = Number(vehicle.vehicleId.replace(/\D/g, ""))
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max
  }, 0)
  return `VEH-${String(highest + 1).padStart(4, "0")}`
}

async function prepareVehicleInput(
  input: VehicleInput,
  excludeId?: string
): Promise<VehicleInput> {
  const name = input.name.trim()
  if (!name) {
    throw new Error("Vehicle name is required.")
  }

  const registrationNumber = normalizeRegistration(input.registrationNumber)
  if (!registrationNumber) {
    throw new Error("Registration number is required.")
  }

  const keyNumber = input.keyNumber.trim()
  if (!keyNumber) {
    throw new Error("Key number is required.")
  }

  const vehicles = await vehicleStore.list()
  const duplicate = vehicles.some(
    (vehicle) =>
      vehicle.id !== excludeId && vehicle.registrationNumber === registrationNumber
  )
  if (duplicate) {
    throw new Error(`Registration number ${registrationNumber} is already registered.`)
  }

  return { name, registrationNumber, keyNumber }
}

export async function createVehicle(input: VehicleInput): Promise<Vehicle> {
  const prepared = await prepareVehicleInput(input)
  const vehicles = await vehicleStore.list()
  return vehicleStore.create({ ...prepared, vehicleId: nextVehicleId(vehicles) })
}

export async function updateVehicle(id: string, input: VehicleInput): Promise<Vehicle> {
  const current = await vehicleStore.get(id)
  if (!current) {
    throw new Error("This vehicle no longer exists. Refresh the page and try again.")
  }
  const prepared = await prepareVehicleInput(input, id)
  return vehicleStore.update(id, prepared)
}

/**
 * Removes a vehicle. Refused while its key is out; readings are cleared with the
 * vehicle, while key handovers are kept so employee history still shows the
 * (now deleted) vehicle.
 */
export async function deleteVehicle(id: string): Promise<void> {
  const vehicle = await vehicleStore.get(id)
  if (!vehicle) {
    return
  }
  const active = await getActiveKeyHandover(id)
  if (active) {
    throw new Error("This vehicle's key is currently issued. Return the key before deleting it.")
  }
  await vehicleStore.remove(id)
  const readings = await vehicleReadingStore.list()
  await vehicleReadingStore.replaceAll(readings.filter((reading) => reading.vehicleId !== id))
}

/* ------------------------------------------------------------------ */
/* Key handovers                                                       */
/* ------------------------------------------------------------------ */

export async function getVehicleKeyHandovers(): Promise<VehicleKeyHandover[]> {
  const all = await vehicleKeyHandoverStore.list()
  return [...all].sort((a, b) => b.givenDate.localeCompare(a.givenDate))
}

export async function getKeyHandoversByVehicle(
  vehicleId: string
): Promise<VehicleKeyHandover[]> {
  return (await getVehicleKeyHandovers()).filter((handover) => handover.vehicleId === vehicleId)
}

export async function getKeyHandoversByEmployee(
  employeeId: string
): Promise<VehicleKeyHandover[]> {
  return (await getVehicleKeyHandovers()).filter(
    (handover) => handover.employeeId === employeeId
  )
}

export async function getActiveKeyHandover(
  vehicleId: string
): Promise<VehicleKeyHandover | null> {
  return (
    (await getKeyHandoversByVehicle(vehicleId)).find(
      (handover) => handover.status === "Active"
    ) ?? null
  )
}

export async function getVehicleKeyStatus(vehicleId: string): Promise<VehicleKeyStatus> {
  return (await getActiveKeyHandover(vehicleId)) ? "Issued" : "Available"
}

/** Hands a vehicle key to an active employee. */
export async function issueVehicleKey(
  input: VehicleKeyHandoverInput
): Promise<VehicleKeyHandover> {
  const vehicle = await vehicleStore.get(input.vehicleId)
  if (!vehicle) {
    throw new Error("This vehicle no longer exists. Refresh the page and try again.")
  }

  if (!input.employeeId) {
    throw new Error("Select an employee to receive this key.")
  }
  const employee = await employeeStore.get(input.employeeId)
  if (!employee) {
    throw new Error("Select a valid employee.")
  }
  if (employee.status !== "Active") {
    throw new Error(
      `${employee.name} is marked "${employee.status}" and cannot receive a vehicle key.`
    )
  }
  if (!input.givenDate) {
    throw new Error("Given date is required.")
  }

  const existing = await getActiveKeyHandover(input.vehicleId)
  if (existing) {
    throw new Error("This vehicle's key is already issued. Return it before issuing it again.")
  }

  return vehicleKeyHandoverStore.create({
    vehicleId: input.vehicleId,
    employeeId: input.employeeId,
    givenDate: input.givenDate,
    returnedDate: null,
    status: "Active",
    remarks: input.remarks?.trim() || null,
    returnRemarks: null,
  })
}

/** Closes an open key handover, keeping the record as history. */
export async function returnVehicleKey(
  id: string,
  input: VehicleKeyReturnInput
): Promise<VehicleKeyHandover> {
  const handover = await vehicleKeyHandoverStore.get(id)
  if (!handover) {
    throw new Error("Key handover no longer exists. Refresh the page and try again.")
  }
  if (handover.status === "Returned") {
    throw new Error("This key has already been returned.")
  }
  if (!input.returnedDate) {
    throw new Error("Return date is required.")
  }
  if (input.returnedDate < handover.givenDate) {
    throw new Error("Return date cannot be before the given date.")
  }

  return vehicleKeyHandoverStore.update(id, {
    status: "Returned",
    returnedDate: input.returnedDate,
    returnRemarks: input.remarks?.trim() || null,
  })
}

/* ------------------------------------------------------------------ */
/* Meter readings                                                      */
/* ------------------------------------------------------------------ */

/** All readings, newest first; optionally limited to one vehicle. */
export async function getVehicleReadings(vehicleId?: string): Promise<VehicleReading[]> {
  const all = await vehicleReadingStore.list()
  const scoped = vehicleId ? all.filter((reading) => reading.vehicleId === vehicleId) : all
  return [...scoped].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date)
    return byDate !== 0 ? byDate : b.id.localeCompare(a.id)
  })
}

export async function getLatestReading(vehicleId: string): Promise<VehicleReading | null> {
  const readings = await getVehicleReadings(vehicleId)
  return readings[0] ?? null
}

export async function getVehicleTotalDistance(vehicleId: string): Promise<number> {
  const readings = await getVehicleReadings(vehicleId)
  return readings.reduce((total, reading) => total + reading.distance, 0)
}

export async function createVehicleReading(
  input: VehicleReadingInput
): Promise<VehicleReading> {
  const vehicle = await vehicleStore.get(input.vehicleId)
  if (!vehicle) {
    throw new Error("This vehicle no longer exists. Refresh the page and try again.")
  }
  if (!input.date) {
    throw new Error("Reading date is required.")
  }
  if (!Number.isFinite(input.previousReading) || input.previousReading < 0) {
    throw new Error("Previous reading must be zero or greater.")
  }
  if (!Number.isFinite(input.currentReading) || input.currentReading < 0) {
    throw new Error("Current reading must be zero or greater.")
  }
  if (input.currentReading < input.previousReading) {
    throw new Error("Current reading cannot be less than the previous reading.")
  }
  const recordedBy = input.recordedBy.trim()
  if (!recordedBy) {
    throw new Error("Recorded by is required.")
  }

  const readings = await vehicleReadingStore.list()
  const duplicate = readings.some(
    (reading) => reading.vehicleId === input.vehicleId && reading.date === input.date
  )
  if (duplicate) {
    throw new Error("A reading for this vehicle is already recorded on that date.")
  }

  return vehicleReadingStore.create({
    vehicleId: input.vehicleId,
    date: input.date,
    previousReading: input.previousReading,
    currentReading: input.currentReading,
    distance: input.currentReading - input.previousReading,
    recordedBy,
    notes: input.notes?.trim() || null,
  })
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

export async function getVehicleStats(): Promise<VehicleStats> {
  const [vehicles, handovers, readings] = await Promise.all([
    getVehicles(),
    getVehicleKeyHandovers(),
    getVehicleReadings(),
  ])

  const active = handovers.filter((handover) => handover.status === "Active")
  const issuedVehicleIds = new Set(active.map((handover) => handover.vehicleId))
  const total = vehicles.length
  const keysIssued = vehicles.filter((vehicle) => issuedVehicleIds.has(vehicle.id)).length

  return {
    total,
    available: total - keysIssued,
    keysHeld: active.length,
    keysIssued,
    totalDistance: readings.reduce((sum, reading) => sum + reading.distance, 0),
  }
}

export async function filterVehicles(filters: VehicleFilters): Promise<Vehicle[]> {
  const { search, name, keyStatus } = filters
  const [vehicles, handovers] = await Promise.all([
    getVehicles(),
    getVehicleKeyHandovers(),
  ])
  const issuedVehicleIds = new Set(
    handovers
      .filter((handover) => handover.status === "Active")
      .map((handover) => handover.vehicleId)
  )

  return vehicles.filter((vehicle) => {
    const status: VehicleKeyStatus = issuedVehicleIds.has(vehicle.id) ? "Issued" : "Available"

    if (name && name !== "All" && vehicle.name !== name) {
      return false
    }
    if (keyStatus && keyStatus !== "All" && status !== keyStatus) {
      return false
    }
    if (search && search.trim()) {
      const query = search.trim()
      const haystack = [
        vehicle.name,
        vehicle.registrationNumber,
        vehicle.keyNumber,
        vehicle.vehicleId,
      ]
      if (!haystack.some((field) => includesIgnoreCase(field, query))) {
        return false
      }
    }
    return true
  })
}
