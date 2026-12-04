import type { NetworkDeviceType } from "@/types"

/**
 * Seed master list of Network Device Types, manageable from
 * Settings → Network Device Types.
 */
export const networkDeviceTypes: NetworkDeviceType[] = [
  { id: "ndt-laptop", name: "Laptop", status: "Active" },
  { id: "ndt-desktop", name: "Desktop", status: "Active" },
  { id: "ndt-mobile", name: "Mobile", status: "Active" },
  { id: "ndt-tablet", name: "Tablet", status: "Active" },
  { id: "ndt-printer", name: "Printer", status: "Active" },
  { id: "ndt-biometric", name: "Biometric Device", status: "Active" },
  { id: "ndt-router", name: "Router", status: "Active" },
  { id: "ndt-switch", name: "Switch", status: "Active" },
  { id: "ndt-access-point", name: "Access Point", status: "Active" },
  { id: "ndt-server", name: "Server", status: "Active" },
  { id: "ndt-other", name: "Other", status: "Active" },
]