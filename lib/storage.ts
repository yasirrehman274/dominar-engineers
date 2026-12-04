/**
 * Single place where the prototype talks to the browser.
 *
 * Services never touch `window.localStorage` directly, so swapping this file for
 * `fetch` calls against the future REST API only changes the service layer.
 */

export const STORAGE_CHANGE_EVENT = "dominar-engineers:storage-change"

interface StorageChangeDetail {
  key: string
}

export function isBrowser(): boolean {
  return typeof window !== "undefined"
}

export function readStored<T>(key: string, fallback: T): T {
  if (!isBrowser()) {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) {
      return fallback
    }
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStored<T>(key: string, value: T): void {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(
    new CustomEvent<StorageChangeDetail>(STORAGE_CHANGE_EVENT, { detail: { key } })
  )
}

export function removeStored(key: string): void {
  if (!isBrowser()) {
    return
  }

  window.localStorage.removeItem(key)
  window.dispatchEvent(
    new CustomEvent<StorageChangeDetail>(STORAGE_CHANGE_EVENT, { detail: { key } })
  )
}

/** Restores a collection to the values shipped in `data/`. */
export function resetStored(key: string): void {
  removeStored(key)
}

/** Generates the internal record key. Never shown to users — printed IDs stay manual. */
export function createRecordId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
