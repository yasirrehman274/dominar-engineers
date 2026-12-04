import { includesIgnoreCase, nowForDateTimeInput, todayIso } from "@/lib/format"
import { employeeStore, visitorStore } from "@/services/stores"
import type {
  Visitor,
  VisitorFilters,
  VisitorInput,
  VisitorStats,
  VisitorStatus,
} from "@/types"

export async function getVisitors(): Promise<Visitor[]> {
  const all = await visitorStore.list()
  return [...all].sort((a, b) => (b.checkIn ?? "").localeCompare(a.checkIn ?? ""))
}

export async function getVisitorById(id: string): Promise<Visitor | null> {
  return visitorStore.get(id)
}

export async function getVisitorsByStatus(status: VisitorStatus): Promise<Visitor[]> {
  return (await getVisitors()).filter((visitor) => visitor.status === status)
}

export async function getVisitorsCurrentlyInside(): Promise<Visitor[]> {
  return getVisitorsByStatus("Inside")
}

export async function getVisitorsForDate(isoDate: string): Promise<Visitor[]> {
  return (await getVisitors()).filter((visitor) => visitor.checkIn?.startsWith(isoDate))
}

export async function getVisitorStats(): Promise<VisitorStats> {
  const all = await getVisitors()
  const today = todayIso()
  return {
    total: all.length,
    expected: all.filter((visitor) => visitor.status === "Expected").length,
    inside: all.filter((visitor) => visitor.status === "Inside").length,
    left: all.filter((visitor) => visitor.status === "Left").length,
    today: all.filter((visitor) => visitor.checkIn?.startsWith(today)).length,
  }
}

export async function filterVisitors(filters: VisitorFilters): Promise<Visitor[]> {
  const { search, status, date, departmentId, personToMeetEmployeeId } = filters
  const [base, employees] = await Promise.all([getVisitors(), employeeStore.list()])
  const employeeDepartment = new Map(
    employees.map((employee) => [employee.id, employee.departmentId])
  )

  return base.filter((visitor) => {
    if (status && status !== "All" && visitor.status !== status) {
      return false
    }
    if (date && visitor.checkIn && !visitor.checkIn.startsWith(date)) {
      return false
    }
    if (
      personToMeetEmployeeId &&
      personToMeetEmployeeId !== "All" &&
      visitor.personToMeetEmployeeId !== personToMeetEmployeeId
    ) {
      return false
    }
    if (
      departmentId &&
      departmentId !== "All" &&
      employeeDepartment.get(visitor.personToMeetEmployeeId) !== departmentId
    ) {
      return false
    }
    if (search && search.trim()) {
      const query = search.trim()
      const haystack = [
        visitor.name,
        visitor.visitorId,
        visitor.cnic,
        visitor.phone,
        visitor.purpose,
      ]
      if (!haystack.some((field) => includesIgnoreCase(field, query))) {
        return false
      }
    }
    return true
  })
}

export async function isVisitorIdTaken(
  visitorId: string,
  exceptId?: string
): Promise<boolean> {
  const normalized = visitorId.trim().toLowerCase()
  const all = await getVisitors()
  return all.some(
    (visitor) => visitor.id !== exceptId && visitor.visitorId.toLowerCase() === normalized
  )
}

export async function createVisitor(input: VisitorInput): Promise<Visitor> {
  if (await isVisitorIdTaken(input.visitorId)) {
    throw new Error(`Visitor ID "${input.visitorId}" is already in use.`)
  }
  const hasCheckedIn = Boolean(input.checkIn)
  return visitorStore.create({
    ...input,
    checkOut: null,
    status: hasCheckedIn ? "Inside" : "Expected",
  })
}

export async function updateVisitor(
  id: string,
  input: VisitorInput
): Promise<Visitor> {
  if (await isVisitorIdTaken(input.visitorId, id)) {
    throw new Error(`Visitor ID "${input.visitorId}" is already in use.`)
  }
  const current = await visitorStore.get(id)
  const status: VisitorStatus = current?.checkOut ? "Left" : input.checkIn ? "Inside" : "Expected"
  return visitorStore.update(id, { ...input, checkOut: current?.checkOut ?? null, status })
}

export async function checkInVisitor(id: string): Promise<Visitor> {
  const visitor = await visitorStore.get(id)
  if (!visitor) {
    throw new Error("Visitor record no longer exists.")
  }
  if (visitor.status === "Inside") {
    throw new Error(`${visitor.name} is already checked in.`)
  }
  if (visitor.status === "Left") {
    throw new Error(`${visitor.name} has already left the premises.`)
  }
  return visitorStore.update(id, { checkIn: nowForDateTimeInput(), checkOut: null, status: "Inside" })
}

export async function checkOutVisitor(id: string): Promise<Visitor> {
  const visitor = await visitorStore.get(id)
  if (!visitor) {
    throw new Error("Visitor record no longer exists.")
  }
  if (visitor.status !== "Inside") {
    throw new Error(`${visitor.name} is not checked in.`)
  }
  return visitorStore.update(id, { checkOut: nowForDateTimeInput(), status: "Left" })
}

export async function deleteVisitor(id: string): Promise<void> {
  const visitor = await visitorStore.get(id)
  if (visitor?.status === "Inside") {
    throw new Error("Check this visitor out before deleting the record.")
  }
  await visitorStore.remove(id)
}
