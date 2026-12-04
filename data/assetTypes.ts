import type { AssetType } from "@/types"

/**
 * Seed master list of Asset Types.
 *
 * Seeded from the categories actually used by `data/assets.ts` so no existing
 * asset is orphaned. Laptop, Desktop and Monitor start Active; every other
 * category that is already in use is preserved as Inactive (still selectable
 * when editing an old asset) and can be reactivated from Settings → Asset Types.
 */
export const assetTypes: AssetType[] = [
  { id: "atype-laptop", name: "Laptop", status: "Active" },
  { id: "atype-desktop", name: "Desktop", status: "Active" },
  { id: "atype-monitor", name: "Monitor", status: "Active" },
  { id: "atype-printer", name: "Printer", status: "Inactive" },
  { id: "atype-mobile", name: "Mobile", status: "Inactive" },
  { id: "atype-tablet", name: "Tablet", status: "Inactive" },
  { id: "atype-keyboard", name: "Keyboard", status: "Inactive" },
  { id: "atype-mouse", name: "Mouse", status: "Inactive" },
  { id: "atype-ups", name: "UPS", status: "Inactive" },
  { id: "atype-router", name: "Router", status: "Inactive" },
  { id: "atype-switch", name: "Switch", status: "Inactive" },
  { id: "atype-projector", name: "Projector", status: "Inactive" },
  { id: "atype-headset", name: "Headset", status: "Inactive" },
  { id: "atype-other", name: "Other", status: "Inactive" },
]