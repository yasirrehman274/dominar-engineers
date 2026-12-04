import { assets } from "@/data/assets"
import type { NetworkDevice } from "@/types"

/**
 * Initial Network Registry.
 *
 * Derived from the company's existing network-capable assets (laptops,
 * desktops, mobiles, tablets, printers, routers, switches) so the registry
 * links to real Asset records without duplicating them, plus the biometric
 * attendance device.
 *
 * IMPORTANT: no MAC or IP values are invented. Every device starts with an
 * empty MAC and no IP until an admin enters the real values (see the Asset
 * `remarks` for any imported MAC hints). "Online/offline" is deliberately not
 * modelled — `status` only means registered/Active.
 */

/** Asset category → seeded Network Device Type id. */
const DEVICE_TYPE_BY_CATEGORY: Record<string, string> = {
  Laptop: "ndt-laptop",
  Desktop: "ndt-desktop",
  Mobile: "ndt-mobile",
  Tablet: "ndt-tablet",
  Printer: "ndt-printer",
  Router: "ndt-router",
  Switch: "ndt-switch",
}

const fromAssets: NetworkDevice[] = assets
  .filter((asset) => DEVICE_TYPE_BY_CATEGORY[asset.category] !== undefined)
  .map((asset) => ({
    id: `net-asset-${asset.id}`,
    deviceName: [asset.brand, asset.model].filter(Boolean).join(" ").trim() || asset.assetId,
    deviceTypeId: DEVICE_TYPE_BY_CATEGORY[asset.category],
    ownership: "Company" as const,
    employeeId: null,
    assetId: asset.id,
    macAddress: "",
    ipAddress: null,
    hostname: null,
    networkName: null,
    status: "Active" as const,
    networkAccess: "Allowed" as const,
    notes: null,
  }))

export const networkDevices: NetworkDevice[] = [
  ...fromAssets,
  {
    id: "net-biometric-01",
    deviceName: "Biometric Attendance Device",
    deviceTypeId: "ndt-biometric",
    ownership: "Company",
    employeeId: null,
    assetId: null,
    macAddress: "",
    ipAddress: null,
    hostname: null,
    networkName: null,
    status: "Active",
    networkAccess: "Allowed",
    notes: "Attendance device",
  },
]