import type { Vehicle } from "@/types"

/**
 * Initial vehicle register.
 *
 * Sourced from `source-data/Cars.xlsx`. Only rows with a registration number
 * are imported; the incomplete sheet rows (a Wagon R and two Alto entries with
 * no registration) are deliberately skipped rather than invented.
 *
 * No key handovers or odometer readings are seeded: the source has no handover
 * dates and its "Received" names do not all match known employees. Key status is
 * derived from real handovers, so every vehicle starts with its key available
 * until an admin issues it through the app.
 */
export const vehicles: Vehicle[] = [
  {
    id: "veh-001",
    vehicleId: "VEH-0001",
    name: "Alto",
    registrationNumber: "ARL 978",
    keyNumber: "50207",
  },
  {
    id: "veh-002",
    vehicleId: "VEH-0002",
    name: "Alto",
    registrationNumber: "ALD 931",
    keyNumber: "Smile",
  },
  {
    id: "veh-003",
    vehicleId: "VEH-0003",
    name: "Alto",
    registrationNumber: "BWU 150",
    keyNumber: "50007",
  },
  {
    id: "veh-004",
    vehicleId: "VEH-0004",
    name: "Every",
    registrationNumber: "BWX 586",
    keyNumber: "50208",
  },
]
