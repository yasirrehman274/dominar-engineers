import { includesIgnoreCase } from "@/lib/format"
import { getAssetById, patchAsset } from "@/services/asset.service"
import { assignmentStore, employeeStore } from "@/services/stores"
import type {
  AssetAssignment,
  AssetAssignmentFilters,
  AssetAssignmentInput,
  AssetReturnInput,
  AssignmentStatus,
} from "@/types"

export async function getAssetAssignments(): Promise<AssetAssignment[]> {
  const all = await assignmentStore.list()
  return [...all].sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))
}

export async function getAssignmentById(id: string): Promise<AssetAssignment | null> {
  return assignmentStore.get(id)
}

export async function getActiveAssignments(): Promise<AssetAssignment[]> {
  return (await getAssetAssignments()).filter((assignment) => assignment.status === "Active")
}

/** Full handover history for one asset, newest first. */
export async function getAssignmentsByAsset(assetId: string): Promise<AssetAssignment[]> {
  return (await getAssetAssignments()).filter((assignment) => assignment.assetId === assetId)
}

export async function getAssignmentsByEmployee(
  employeeId: string
): Promise<AssetAssignment[]> {
  return (await getAssetAssignments()).filter(
    (assignment) => assignment.employeeId === employeeId
  )
}

export async function getActiveAssignmentByAsset(
  assetId: string
): Promise<AssetAssignment | null> {
  return (
    (await getAssignmentsByAsset(assetId)).find(
      (assignment) => assignment.status === "Active"
    ) ?? null
  )
}

export async function filterAssetAssignments(
  filters: AssetAssignmentFilters
): Promise<AssetAssignment[]> {
  const { search, employeeId, assetId, status } = filters
  const base = await getAssetAssignments()

  return base.filter((assignment) => {
    if (employeeId && employeeId !== "All" && assignment.employeeId !== employeeId) {
      return false
    }
    if (assetId && assetId !== "All" && assignment.assetId !== assetId) {
      return false
    }
    if (status && status !== "All" && assignment.status !== status) {
      return false
    }
    if (search && search.trim()) {
      const query = search.trim()
      const haystack = [assignment.assignedDate, assignment.remarks ?? ""]
      if (!haystack.some((field) => includesIgnoreCase(field, query))) {
        return false
      }
    }
    return true
  })
}

export async function countAssignmentsByStatus(): Promise<
  Record<AssignmentStatus, number>
> {
  const assignments = await getAssetAssignments()
  return assignments.reduce<Record<AssignmentStatus, number>>(
    (totals, assignment) => {
      totals[assignment.status] += 1
      return totals
    },
    { Active: 0, Returned: 0 }
  )
}

/**
 * Hands an available asset to an employee. The asset record moves to "Assigned"
 * in the same action so the asset list never shows a stale state.
 */
export async function createAssignment(
  input: AssetAssignmentInput
): Promise<AssetAssignment> {
  const employees = await employeeStore.list()
  const recipient = employees.find((employee) => employee.id === input.employeeId)
  if (!recipient) {
    throw new Error("Select an employee to receive this asset.")
  }
  if (recipient.status !== "Active") {
    throw new Error(
      `${recipient.name} is marked "${recipient.status}" and cannot receive company assets.`
    )
  }

  const asset = await getAssetById(input.assetId)
  if (!asset) {
    throw new Error("This asset no longer exists. Refresh the page and try again.")
  }
  if (asset.status !== "Available") {
    throw new Error(
      `Asset ${asset.assetId} is marked "${asset.status}" and cannot be assigned.`
    )
  }

  const existing = await getActiveAssignmentByAsset(input.assetId)
  if (existing) {
    throw new Error("This asset is already issued. Return it before assigning it again.")
  }

  const assignment = await assignmentStore.create({ ...input, status: "Active" })
  await patchAsset(input.assetId, { status: "Assigned" })
  return assignment
}

/** Adjusts an existing handover record without changing who holds the asset. */
export async function updateAssignment(
  id: string,
  patch: Partial<Pick<AssetAssignment, "assignedDate" | "condition" | "remarks">>
): Promise<AssetAssignment> {
  const existing = await assignmentStore.get(id)
  if (!existing) {
    throw new Error("Assignment no longer exists. Refresh the page and try again.")
  }
  return assignmentStore.update(id, {
    assignedDate: patch.assignedDate ?? existing.assignedDate,
    condition: patch.condition ?? existing.condition,
    remarks: patch.remarks?.trim() || undefined,
  })
}

/**
 * Removes a handover record. Refused for open assignments so the asset status
 * cannot drift out of sync with the assignment list.
 */
export async function deleteAssignment(id: string): Promise<void> {
  const assignment = await assignmentStore.get(id)
  if (!assignment) {
    return
  }
  if (assignment.status === "Active") {
    throw new Error("This asset is still issued. Record the return before deleting.")
  }
  await assignmentStore.remove(id)
}

/**
 * Closes an open assignment. The record is kept so the asset keeps its history,
 * and the asset returns to the "Available" pool.
 */
export async function returnAssignment(
  id: string,
  input: AssetReturnInput
): Promise<AssetAssignment> {
  const assignment = await assignmentStore.get(id)
  if (!assignment) {
    throw new Error("Assignment no longer exists. Refresh the page and try again.")
  }
  if (assignment.status === "Returned") {
    throw new Error("This asset has already been returned.")
  }

  const updated = await assignmentStore.update(id, {
    status: "Returned",
    returnedDate: input.returnedDate,
    returnCondition: input.returnCondition,
    missingAccessories: input.missingAccessories?.trim() || null,
    returnRemarks: input.returnRemarks?.trim() || null,
  })

  await patchAsset(assignment.assetId, {
    status: "Available",
    condition: input.returnCondition,
  })

  return updated
}
