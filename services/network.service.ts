import { includesIgnoreCase } from "@/lib/format"
import {
  assetStore,
  assignmentStore,
  employeeStore,
  networkDeviceStore,
  networkDeviceTypeStore,
} from "@/services/stores"
import type {
  NetworkDevice,
  NetworkDeviceFilters,
  NetworkDeviceInput,
  NetworkDeviceStats,
} from "@/types"

/** Matches a bare 12-character hexadecimal MAC string. */
const MAC_HEX = /^[0-9A-F]{12}$/

/** Matches a dotted-quad IPv4 address. */
const IPV4 =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/

/**
 * Normalises any common MAC notation to `AA:BB:CC:DD:EE:FF`. Accepts
 * `AA:BB:CC:DD:EE:FF`, `AA-BB-CC-DD-EE-FF`, `AABBCCDDEEFF` and mixed case.
 * Returns an empty string when the value is not a valid MAC address.
 */
export function normalizeMacAddress(value: string): string {
  const hex = (value ?? "").replace(/[^0-9a-fA-F]/g, "").toUpperCase()
  if (!MAC_HEX.test(hex)) {
    return ""
  }
  return hex.match(/.{2}/g)!.join(":")
}

export function isValidMacAddress(value: string): boolean {
  return normalizeMacAddress(value) !== ""
}

export function isValidIpv4(value: string): boolean {
  return IPV4.test(value.trim())
}

function normalizeOptional(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? ""
  return trimmed ? trimmed : null
}

export async function getNetworkDevices(): Promise<NetworkDevice[]> {
  const all = await networkDeviceStore.list()
  return [...all].sort((a, b) => a.deviceName.localeCompare(b.deviceName))
}

export async function getNetworkDeviceById(id: string): Promise<NetworkDevice | null> {
  return networkDeviceStore.get(id)
}

/**
 * Devices linked to an employee: records that name them directly (personal and
 * explicitly assigned company devices) plus company devices whose asset is
 * currently issued to them. Deduplicated by device id.
 */
export async function getNetworkDevicesByEmployee(
  employeeId: string
): Promise<NetworkDevice[]> {
  const [devices, assignments] = await Promise.all([
    getNetworkDevices(),
    assignmentStore.list(),
  ])
  const assetIds = new Set(
    assignments
      .filter((assignment) => assignment.status === "Active" && assignment.employeeId === employeeId)
      .map((assignment) => assignment.assetId)
  )
  return devices.filter(
    (device) =>
      device.employeeId === employeeId ||
      (device.assetId !== null && assetIds.has(device.assetId))
  )
}

export async function getNetworkDeviceByAsset(assetId: string): Promise<NetworkDevice | null> {
  return (await getNetworkDevices()).find((device) => device.assetId === assetId) ?? null
}

/** Looks up a device by MAC, ignoring formatting and case. */
export async function getNetworkDeviceByMac(mac: string): Promise<NetworkDevice | null> {
  const target = normalizeMacAddress(mac)
  if (!target) {
    return null
  }
  return (await getNetworkDevices()).find((device) => device.macAddress === target) ?? null
}

/** True when another device already owns this MAC. Edit-safe via `exceptId`. */
export async function isMacRegistered(mac: string, exceptId?: string): Promise<boolean> {
  const target = normalizeMacAddress(mac)
  if (!target) {
    return false
  }
  const devices = await networkDeviceStore.list()
  return devices.some((device) => device.id !== exceptId && device.macAddress === target)
}

/** Registration totals derived from the registry. */
export async function getNetworkStats(): Promise<NetworkDeviceStats> {
  const devices = await getNetworkDevices()
  return devices.reduce<NetworkDeviceStats>(
    (totals, device) => {
      totals.total += 1
      if (device.networkAccess === "Allowed") {
        totals.authorized += 1
      } else {
        totals.unauthorized += 1
      }
      if (device.ownership === "Company") {
        totals.company += 1
      } else {
        totals.personal += 1
      }
      if (device.status === "Active") {
        totals.active += 1
      } else {
        totals.inactive += 1
      }
      return totals
    },
    { total: 0, authorized: 0, unauthorized: 0, company: 0, personal: 0, active: 0, inactive: 0 }
  )
}

export async function filterNetworkDevices(
  filters: NetworkDeviceFilters
): Promise<NetworkDevice[]> {
  const { search, deviceTypeId, ownership, employeeId, status, networkAccess } = filters
  const [devices, types, employees] = await Promise.all([
    getNetworkDevices(),
    networkDeviceTypeStore.list(),
    employeeStore.list(),
  ])
  const typeName = new Map(types.map((type) => [type.id, type.name]))
  const employeeName = new Map(employees.map((employee) => [employee.id, employee.name]))

  return devices.filter((device) => {
    if (deviceTypeId && deviceTypeId !== "All" && device.deviceTypeId !== deviceTypeId) {
      return false
    }
    if (ownership && ownership !== "All" && device.ownership !== ownership) {
      return false
    }
    if (employeeId && employeeId !== "All" && device.employeeId !== employeeId) {
      return false
    }
    if (status && status !== "All" && device.status !== status) {
      return false
    }
    if (networkAccess && networkAccess !== "All" && device.networkAccess !== networkAccess) {
      return false
    }
    if (search && search.trim()) {
      const query = search.trim()
      const haystack = [
        device.deviceName,
        typeName.get(device.deviceTypeId) ?? "",
        device.macAddress,
        device.ipAddress ?? "",
        device.hostname ?? "",
        device.networkName ?? "",
        device.employeeId ? employeeName.get(device.employeeId) ?? "" : "",
      ]
      if (!haystack.some((field) => includesIgnoreCase(field, query))) {
        return false
      }
    }
    return true
  })
}

/** Validates and normalises incoming device data before it is persisted. */
async function prepareInput(
  input: NetworkDeviceInput,
  excludeId?: string
): Promise<NetworkDeviceInput> {
  const deviceName = input.deviceName.trim()
  if (!deviceName) {
    throw new Error("Device name is required.")
  }

  if (!input.deviceTypeId) {
    throw new Error("Select a device type.")
  }
  const deviceType = await networkDeviceTypeStore.get(input.deviceTypeId)
  if (!deviceType) {
    throw new Error("Select a valid device type.")
  }

  const mac = normalizeMacAddress(input.macAddress)
  if (!mac) {
    throw new Error("Enter a valid MAC address (e.g. AA:BB:CC:DD:EE:FF).")
  }
  if (await isMacRegistered(mac, excludeId)) {
    throw new Error(`MAC address ${mac} is already registered to another device.`)
  }

  const ip = normalizeOptional(input.ipAddress)
  if (ip && !isValidIpv4(ip)) {
    throw new Error("Enter a valid IPv4 address (e.g. 192.168.1.20).")
  }

  if (input.ownership === "Personal" && !input.employeeId) {
    throw new Error("A personal device must be linked to an employee.")
  }
  if (input.employeeId) {
    const employee = await employeeStore.get(input.employeeId)
    if (!employee) {
      throw new Error("Select a valid employee.")
    }
  }

  if (input.assetId) {
    const asset = await assetStore.get(input.assetId)
    if (!asset) {
      throw new Error("Select a valid company asset.")
    }
  }

  return {
    deviceName,
    deviceTypeId: input.deviceTypeId,
    ownership: input.ownership,
    employeeId: input.employeeId || null,
    assetId: input.ownership === "Company" ? input.assetId || null : null,
    macAddress: mac,
    ipAddress: ip,
    hostname: normalizeOptional(input.hostname),
    networkName: normalizeOptional(input.networkName),
    status: input.status,
    networkAccess: input.networkAccess,
    notes: normalizeOptional(input.notes),
  }
}

export async function createNetworkDevice(
  input: NetworkDeviceInput
): Promise<NetworkDevice> {
  const prepared = await prepareInput(input)
  return networkDeviceStore.create(prepared)
}

export async function updateNetworkDevice(
  id: string,
  input: NetworkDeviceInput
): Promise<NetworkDevice> {
  const current = await networkDeviceStore.get(id)
  if (!current) {
    throw new Error("This network device no longer exists. Refresh the page and try again.")
  }
  const prepared = await prepareInput(input, id)
  return networkDeviceStore.update(id, prepared)
}

export async function deleteNetworkDevice(id: string): Promise<void> {
  await networkDeviceStore.remove(id)
}