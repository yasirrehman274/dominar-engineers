import { includesIgnoreCase } from "@/lib/format"
import { parcelStore } from "@/services/stores"
import type { Parcel, ParcelFilters, ParcelInput, ParcelStatus } from "@/types"

export async function getParcels(): Promise<Parcel[]> {
  const all = await parcelStore.list()
  return [...all].sort((a, b) => b.date.localeCompare(a.date))
}

export async function getParcelById(id: string): Promise<Parcel | null> {
  return parcelStore.get(id)
}

export async function getParcelsByStatus(status: ParcelStatus): Promise<Parcel[]> {
  return (await getParcels()).filter((parcel) => parcel.status === status)
}

export async function getPendingParcels(): Promise<Parcel[]> {
  return getParcelsByStatus("Pending")
}

export async function getParcelsForDate(isoDate: string): Promise<Parcel[]> {
  return (await getParcels()).filter((parcel) => parcel.date === isoDate)
}

export async function filterParcels(filters: ParcelFilters): Promise<Parcel[]> {
  const { search, status, departmentId } = filters
  const base = await getParcels()

  return base.filter((parcel) => {
    if (status && status !== "All" && parcel.status !== status) {
      return false
    }
    if (
      departmentId &&
      departmentId !== "All" &&
      parcel.departmentId !== departmentId
    ) {
      return false
    }
    if (search && search.trim()) {
      const query = search.trim()
      const haystack = [
        parcel.parcelId,
        parcel.courier,
        parcel.trackingNumber,
        parcel.receivedFrom,
        parcel.remarks ?? "",
      ]
      if (!haystack.some((field) => includesIgnoreCase(field, query))) {
        return false
      }
    }
    return true
  })
}

export async function isParcelIdTaken(
  parcelId: string,
  exceptId?: string
): Promise<boolean> {
  const normalized = parcelId.trim().toLowerCase()
  const all = await getParcels()
  return all.some(
    (parcel) => parcel.id !== exceptId && parcel.parcelId.toLowerCase() === normalized
  )
}

export async function createParcel(input: ParcelInput): Promise<Parcel> {
  if (await isParcelIdTaken(input.parcelId)) {
    throw new Error(`Parcel ID "${input.parcelId}" is already in use.`)
  }
  return parcelStore.create(input)
}

export async function updateParcel(id: string, input: ParcelInput): Promise<Parcel> {
  if (await isParcelIdTaken(input.parcelId, id)) {
    throw new Error(`Parcel ID "${input.parcelId}" is already in use.`)
  }
  return parcelStore.update(id, input)
}

export async function updateParcelStatus(
  id: string,
  status: ParcelStatus
): Promise<Parcel> {
  return parcelStore.update(id, { status })
}

export async function deleteParcel(id: string): Promise<void> {
  await parcelStore.remove(id)
}
