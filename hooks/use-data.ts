"use client"

import * as React from "react"

import { STORAGE_CHANGE_EVENT } from "@/lib/storage"

export interface DataState<T> {
  data: T
  loading: boolean
  error: string | null
  /** Re-runs the loader on demand, e.g. from a "Retry" button. */
  refresh: () => void
}

export interface QueryOptions<T = unknown> {
  /** Restrict the storage subscription to one or more collections. */
  storageKey?: string | string[]
  /** Skip loading entirely, e.g. while an id is still unknown. */
  enabled?: boolean
  /** Rendered value on the server and before the first load completes. */
  initialData?: T
  /** Re-runs the loader whenever any value in this list changes. */
  deps?: React.DependencyList
}

interface StorageChangeDetail {
  key: string
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again."
}

/**
 * Runs a service function and re-runs it whenever the service layer announces a
 * write, so every screen reading the same collection stays in sync.
 */
export function useQuery<T>(
  loader: () => Promise<T>,
  options?: QueryOptions<T>
): DataState<T> {
  const { storageKey, enabled = true, initialData, deps } = options ?? {}
  const storageKeys = React.useMemo(
    () => (Array.isArray(storageKey) ? storageKey : storageKey ? [storageKey] : []),
    [storageKey]
  )
  // Serialised so callers can pass inline arrays without re-triggering every render.
  const depsKey = JSON.stringify(deps ?? [])

  const loaderRef = React.useRef(loader)
  loaderRef.current = loader

  const [state, setState] = React.useState<{
    data: T
    loading: boolean
    error: string | null
  }>({ data: initialData as T, loading: enabled, error: null })

  const run = React.useCallback(async () => {
    if (!enabled) {
      return
    }
    setState((current) => ({ ...current, loading: true, error: null }))
    try {
      const data = await loaderRef.current()
      setState({ data, loading: false, error: null })
    } catch (error) {
      setState((current) => ({
        data: current.data,
        loading: false,
        error: messageOf(error),
      }))
    }
    // `depsKey` intentionally forces a re-run when caller-supplied deps change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, depsKey])

  React.useEffect(() => {
    void run()
  }, [run])

  React.useEffect(() => {
    if (!enabled) {
      return
    }
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<StorageChangeDetail>).detail
      if (storageKeys.length === 0 || !detail || storageKeys.includes(detail.key)) {
        void run()
      }
    }
    window.addEventListener(STORAGE_CHANGE_EVENT, onChange)
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, onChange)
  }, [enabled, run, storageKeys])

  return { ...state, refresh: () => void run() }
}

/** Convenience wrapper for list-shaped service calls. */
export function useCollection<T>(
  loader: () => Promise<T[]>,
  options?: QueryOptions<T[]>
): DataState<T[]> {
  return useQuery(loader, { ...options, initialData: options?.initialData ?? [] })
}
