"use client"

import * as React from "react"

import { useCollection } from "@/hooks/use-data"
import { getAssets } from "@/services/asset.service"
import { getAssetTypes } from "@/services/assetType.service"
import { getNetworkDeviceTypes } from "@/services/networkDeviceType.service"
import { getDepartments } from "@/services/department.service"
import { getDesignations } from "@/services/designation.service"
import { getEmployees } from "@/services/employee.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type {
  Asset,
  AssetType,
  Department,
  Designation,
  Employee,
  NetworkDeviceType,
  SelectOption,
} from "@/types"

const UNASSIGNED = "Unassigned"

export interface ReferenceData<T extends { id: string }> {
  items: T[]
  loading: boolean
  byId: Map<string, T>
  /** Human readable label for an id, with a safe fallback for deleted records. */
  labelOf: (id: string | null | undefined, fallback?: string) => string
  options: SelectOption[]
}

function useReference<T extends { id: string }>(
  loader: () => Promise<T[]>,
  storageKey: string,
  toOption: (item: T) => SelectOption,
  toLabel: (item: T) => string
): ReferenceData<T> {
  const { data, loading } = useCollection(loader, { storageKey })

  const byId = React.useMemo(() => new Map(data.map((item) => [item.id, item])), [data])

  const labelOf = React.useCallback(
    (id: string | null | undefined, fallback = UNASSIGNED) => {
      if (!id) {
        return fallback
      }
      const item = byId.get(id)
      return item ? toLabel(item) : fallback
    },
    [byId, toLabel]
  )

  const options = React.useMemo(() => data.map(toOption), [data, toOption])

  return { items: data, loading, byId, labelOf, options }
}

function departmentOption(department: Department): SelectOption {
  return {
    label: department.name,
    value: department.id,
    description: department.code,
  }
}

function designationOption(designation: Designation): SelectOption {
  return {
    label: designation.name,
    value: designation.id,
  }
}

function employeeOption(employee: Employee): SelectOption {
  return {
    label: `${employee.name} (${employee.employeeId})`,
    value: employee.id,
    description: employee.contactNo ?? undefined,
  }
}

function assetOption(asset: Asset): SelectOption {
  const brand = asset.brand.trim() || "Brand not provided"
  const model = asset.model.trim() || "Model not provided"
  return {
    label: `${asset.assetId} — ${brand} — ${model}`,
    value: asset.id,
    description: asset.category,
    keywords: [
      asset.assetId,
      asset.category,
      asset.brand,
      asset.model,
      asset.serialNumber,
    ].filter(Boolean),
  }
}

function assetTypeOption(type: AssetType): SelectOption {
  return {
    label: type.name,
    value: type.name,
    description: type.status === "Active" ? undefined : "Inactive",
  }
}

function networkDeviceTypeOption(type: NetworkDeviceType): SelectOption {
  return {
    label: type.name,
    value: type.id,
    description: type.status === "Active" ? undefined : "Inactive",
  }
}

export function useAssetTypes(): ReferenceData<AssetType> {
  return useReference(
    getAssetTypes,
    STORAGE_KEYS.assetTypes,
    assetTypeOption,
    (type) => type.name
  )
}

export function useNetworkDeviceTypes(): ReferenceData<NetworkDeviceType> {
  return useReference(
    getNetworkDeviceTypes,
    STORAGE_KEYS.networkDeviceTypes,
    networkDeviceTypeOption,
    (type) => type.name
  )
}

export function useDepartments(): ReferenceData<Department> {
  return useReference(
    getDepartments,
    STORAGE_KEYS.departments,
    departmentOption,
    (department) => department.name
  )
}

export function useDesignations(): ReferenceData<Designation> {
  return useReference(
    getDesignations,
    STORAGE_KEYS.designations,
    designationOption,
    (designation) => designation.name
  )
}

export function useEmployees(): ReferenceData<Employee> {
  return useReference(
    getEmployees,
    STORAGE_KEYS.employees,
    employeeOption,
    (employee) => employee.name
  )
}

export function useAssets(): ReferenceData<Asset> {
  return useReference(
    getAssets,
    STORAGE_KEYS.assets,
    assetOption,
    (asset) => `${asset.assetId} · ${asset.brand} ${asset.model}`
  )
}

/** Assets that can be handed over right now, i.e. still Available. */
export function useAssignableAssets(): ReferenceData<Asset> {
  const all = useAssets()

  const items = React.useMemo(
    () => all.items.filter((asset) => asset.status === "Available"),
    [all.items]
  )

  const byId = React.useMemo(() => new Map(items.map((item) => [item.id, item])), [items])
  const options = React.useMemo(() => items.map(assetOption), [items])

  return {
    items,
    loading: all.loading,
    byId,
    labelOf: (id, fallback = "Available") => {
      const asset = id ? byId.get(id) : undefined
      return asset ? `${asset.assetId} · ${asset.brand} ${asset.model}` : fallback
    },
    options,
  }
}

/** Members of the Reception department, offered as hosts for visitors. */
export function useReceptionStaff(): ReferenceData<Employee> {
  const departments = useDepartments()
  const employees = useEmployees()

  const reception = React.useMemo(
    () =>
      departments.items.filter(
        (department) => department.name.toLowerCase().includes("reception")
      ),
    [departments.items]
  )

  const items = React.useMemo(() => {
    if (reception.length === 0) {
      return employees.items
    }
    const ids = new Set(reception.map((department) => department.id))
    const filtered = employees.items.filter((employee) => ids.has(employee.departmentId))
    return filtered.length > 0 ? filtered : employees.items
  }, [employees.items, reception])

  const byId = React.useMemo(() => new Map(items.map((item) => [item.id, item])), [items])
  const options = React.useMemo(() => items.map(employeeOption), [items])

  return {
    items,
    loading: employees.loading || departments.loading,
    byId,
    labelOf: (id, fallback = UNASSIGNED) => {
      const employee = id ? byId.get(id) : undefined
      return employee ? employee.name : fallback
    },
    options,
  }
}