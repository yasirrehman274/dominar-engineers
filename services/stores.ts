import { assetAssignments } from "@/data/assetAssignments"
import { assetTypes } from "@/data/assetTypes"
import { assets } from "@/data/assets"
import { departments } from "@/data/departments"
import { designations } from "@/data/designations"
import { employees } from "@/data/employees"
import { networkDeviceTypes } from "@/data/networkDeviceTypes"
import { networkDevices } from "@/data/networkDevices"
import { parcels } from "@/data/parcels"
import { vehicles } from "@/data/vehicles"
import { visitors } from "@/data/visitors"
import {
  ASSETS_SEED_VERSION,
  ASSET_ASSIGNMENTS_SEED_VERSION,
  STORAGE_KEYS,
  VEHICLES_SEED_VERSION,
} from "@/lib/constants"
import { createCrudService } from "@/services/crud.service"
import type {
  Asset,
  AssetAssignment,
  AssetType,
  Department,
  Designation,
  Employee,
  NetworkDevice,
  NetworkDeviceType,
  Parcel,
  Vehicle,
  VehicleKeyHandover,
  VehicleReading,
  Visitor,
} from "@/types"

/**
 * One persistence handle per collection, created up front.
 *
 * Keeping them here means module services can read and write neighbouring
 * collections (an assignment touching an asset, a department counting staff)
 * without importing each other in a cycle.
 */
export const departmentStore = createCrudService<Department>(
  STORAGE_KEYS.departments,
  "dept",
  departments
)

export const designationStore = createCrudService<Designation>(
  STORAGE_KEYS.designations,
  "des",
  designations
)

export const employeeStore = createCrudService<Employee>(
  STORAGE_KEYS.employees,
  "emp",
  employees
)

export const assetStore = createCrudService<Asset>(STORAGE_KEYS.assets, "asset", assets, {
  seedVersion: ASSETS_SEED_VERSION,
})

export const assetTypeStore = createCrudService<AssetType>(
  STORAGE_KEYS.assetTypes,
  "atype",
  assetTypes
)

export const networkDeviceTypeStore = createCrudService<NetworkDeviceType>(
  STORAGE_KEYS.networkDeviceTypes,
  "ndt",
  networkDeviceTypes
)

export const networkDeviceStore = createCrudService<NetworkDevice>(
  STORAGE_KEYS.networkDevices,
  "net",
  networkDevices
)

export const assignmentStore = createCrudService<AssetAssignment>(
  STORAGE_KEYS.assetAssignments,
  "asg",
  assetAssignments,
  { seedVersion: ASSET_ASSIGNMENTS_SEED_VERSION }
)

export const visitorStore = createCrudService<Visitor>(
  STORAGE_KEYS.visitors,
  "vis",
  visitors
)

export const parcelStore = createCrudService<Parcel>(
  STORAGE_KEYS.parcels,
  "pcl",
  parcels
)

export const vehicleStore = createCrudService<Vehicle>(
  STORAGE_KEYS.vehicles,
  "veh",
  vehicles,
  { seedVersion: VEHICLES_SEED_VERSION }
)

export const vehicleKeyHandoverStore = createCrudService<VehicleKeyHandover>(
  STORAGE_KEYS.vehicleKeyHandovers,
  "vkh",
  []
)

export const vehicleReadingStore = createCrudService<VehicleReading>(
  STORAGE_KEYS.vehicleReadings,
  "vrd",
  []
)
