import { createRecordId, readStored, resetStored, writeStored } from "@/lib/storage"

/**
 * Generic persistence mechanics shared by every module service.
 *
 * Today it reads and writes `localStorage`, seeded from the files in `data/`.
 * Replacing these five methods with REST calls is the only change required to
 * move a module onto the backend later — the domain queries stay untouched.
 */
export interface CrudService<T extends { id: string }> {
  list(): Promise<T[]>
  get(id: string): Promise<T | null>
  create(input: Omit<T, "id">): Promise<T>
  update(id: string, patch: Partial<Omit<T, "id">>): Promise<T>
  remove(id: string): Promise<void>
  /** Used by services that need to edit other collections in the same action. */
  replaceAll(items: T[]): Promise<void>
  /** Drops local overrides so the seeded demo data is shown again. */
  reset(): Promise<void>
}

interface CrudServiceOptions {
  /**
   * Bump when the shipped seed changes and previously stored records should be
   * discarded. Lets a data migration replace stale browser state on next read.
   */
  seedVersion?: string | number
}

export function createCrudService<T extends { id: string }>(
  storageKey: string,
  idPrefix: string,
  seed: readonly T[],
  options: CrudServiceOptions = {}
): CrudService<T> {
  const seedVersionKey = `${storageKey}:seed-version`

  const read = (): T[] => {
    if (options.seedVersion !== undefined) {
      const storedVersion = readStored<string | number | null>(seedVersionKey, null)
      if (storedVersion !== options.seedVersion) {
        const fresh = [...seed] as T[]
        writeStored(storageKey, fresh)
        writeStored(seedVersionKey, options.seedVersion)
        return fresh
      }
    }
    return readStored<T[]>(storageKey, seed as T[])
  }
  const write = (items: T[]): void => {
    writeStored(storageKey, items)
  }

  return {
    async list() {
      return read()
    },

    async get(id) {
      return read().find((item) => item.id === id) ?? null
    },

    async create(input) {
      const record = { ...input, id: createRecordId(idPrefix) } as T
      write([...read(), record])
      return record
    },

    async update(id, patch) {
      const items = read()
      const index = items.findIndex((item) => item.id === id)
      if (index === -1) {
        throw new Error("Record no longer exists. Refresh the page and try again.")
      }
      const updated: T = { ...items[index], ...patch, id }
      items[index] = updated
      write(items)
      return updated
    },

    async remove(id) {
      write(read().filter((item) => item.id !== id))
    },

    async replaceAll(items) {
      write(items)
    },

    async reset() {
      resetStored(storageKey)
    },
  }
}
