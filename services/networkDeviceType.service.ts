import { includesIgnoreCase } from "@/lib/format"
import { networkDeviceStore, networkDeviceTypeStore } from "@/services/stores"
import type {
  NetworkDeviceType,
  NetworkDeviceTypeFilters,
  NetworkDeviceTypeInput,
  NetworkDeviceTypeWithCount,
  RecordStatus,
} from "@/types"

/** Case-insensitive comparison key for type names. */
function normalise(name: string): string {
  return name.trim().toLowerCase()
}

export async function getNetworkDeviceTypes(): Promise<NetworkDeviceType[]> {
  const types = await networkDeviceTypeStore.list()
  return [...types].sort((a, b) => a.name.localeCompare(b.name))
}

export async function getActiveNetworkDeviceTypes(): Promise<NetworkDeviceType[]> {
  return (await getNetworkDeviceTypes()).filter((type) => type.status === "Active")
}

export async function getNetworkDeviceTypeById(
  id: string
): Promise<NetworkDeviceType | null> {
  return networkDeviceTypeStore.get(id)
}

export async function isNetworkDeviceTypeNameTaken(
  name: string,
  excludeId?: string
): Promise<boolean> {
  const target = normalise(name)
  if (!target) {
    return false
  }
  const types = await networkDeviceTypeStore.list()
  return types.some((type) => type.id !== excludeId && normalise(type.name) === target)
}

/** Validates a name and returns it trimmed, throwing a user-facing message otherwise. */
async function assertNameAvailable(name: string, excludeId?: string): Promise<string> {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new Error("Device type name is required.")
  }
  if (await isNetworkDeviceTypeNameTaken(trimmed, excludeId)) {
    throw new Error(`A device type named "${trimmed}" already exists.`)
  }
  return trimmed
}

export async function createNetworkDeviceType(
  input: NetworkDeviceTypeInput
): Promise<NetworkDeviceType> {
  const name = await assertNameAvailable(input.name)
  return networkDeviceTypeStore.create({ name, status: input.status })
}

/**
 * Renames and/or changes the status of a device type. Devices reference the
 * type by its internal id, so renaming never orphans or duplicates a device.
 */
export async function updateNetworkDeviceType(
  id: string,
  input: NetworkDeviceTypeInput
): Promise<NetworkDeviceType> {
  const current = await networkDeviceTypeStore.get(id)
  if (!current) {
    throw new Error("This device type no longer exists. Refresh the page and try again.")
  }
  const name = await assertNameAvailable(input.name, id)
  return networkDeviceTypeStore.update(id, { name, status: input.status })
}

export async function setNetworkDeviceTypeStatus(
  id: string,
  status: RecordStatus
): Promise<NetworkDeviceType> {
  return networkDeviceTypeStore.update(id, { status })
}

export async function activateNetworkDeviceType(id: string): Promise<NetworkDeviceType> {
  return setNetworkDeviceTypeStatus(id, "Active")
}

export async function deactivateNetworkDeviceType(id: string): Promise<NetworkDeviceType> {
  return setNetworkDeviceTypeStatus(id, "Inactive")
}

/** Device usage counts keyed by Network Device Type id. */
export async function getNetworkDeviceTypeUsageCounts(): Promise<Record<string, number>> {
  const [types, devices] = await Promise.all([
    networkDeviceTypeStore.list(),
    networkDeviceStore.list(),
  ])
  const counts: Record<string, number> = {}
  for (const type of types) {
    counts[type.id] = 0
  }
  for (const device of devices) {
    if (counts[device.deviceTypeId] !== undefined) {
      counts[device.deviceTypeId] += 1
    }
  }
  return counts
}

export async function getNetworkDeviceTypesWithCounts(
  filters: NetworkDeviceTypeFilters = {}
): Promise<NetworkDeviceTypeWithCount[]> {
  const [types, counts] = await Promise.all([
    getNetworkDeviceTypes(),
    getNetworkDeviceTypeUsageCounts(),
  ])
  const term = filters.search?.trim() ?? ""
  const status = filters.status ?? "All"

  return types
    .filter((type) => (status === "All" ? true : type.status === status))
    .filter((type) => (term ? includesIgnoreCase(type.name, term) : true))
    .map((type) => ({ ...type, deviceCount: counts[type.id] ?? 0 }))
}