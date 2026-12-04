import { DEFAULT_SETTINGS, STORAGE_KEYS } from "@/lib/constants"
import { readStored, resetStored, writeStored } from "@/lib/storage"
import type { CompanySettings } from "@/types"

export async function getSettings(): Promise<CompanySettings> {
  return readStored<CompanySettings>(STORAGE_KEYS.settings, { ...DEFAULT_SETTINGS })
}

export async function updateSettings(
  input: Partial<CompanySettings>
): Promise<CompanySettings> {
  const current = await getSettings()
  const next: CompanySettings = { ...current, ...input }
  writeStored(STORAGE_KEYS.settings, next)
  return next
}

export async function resetSettings(): Promise<CompanySettings> {
  resetStored(STORAGE_KEYS.settings)
  return { ...DEFAULT_SETTINGS }
}

/** Clears every local override so all modules fall back to the files in `data/`. */
export async function resetAllData(): Promise<void> {
  for (const key of Object.values(STORAGE_KEYS)) {
    resetStored(key)
  }
}
