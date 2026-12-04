"use client"

import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react"

import { cn } from "cn"
import type { SelectOption } from "@/types"

export interface SearchableSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  ariaLabel?: string
  id?: string
  disabled?: boolean
  invalid?: boolean
  triggerClassName?: string
  popupClassName?: string
  searchPlaceholder?: string
  emptyMessage?: string
}

const TRIGGER_CLASSES =
  "flex w-fit items-center justify-between gap-1.5 overflow-hidden rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

/**
 * Single-select dropdown with an in-popup search field. Built on Base UI's
 * Combobox so keyboard navigation, filtering and accessibility are handled
 * for us while matching the application's existing Select styling.
 */
export function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder,
  ariaLabel,
  id,
  disabled,
  invalid,
  triggerClassName,
  popupClassName,
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
}: SearchableSelectProps) {
  const items = React.useMemo(
    () =>
      Combobox.createItems(options, {
        getValue: (option) => option.value,
        getLabel: (option) => option.label,
      }),
    [options]
  )

  const matchesOption = React.useCallback((option: SelectOption, query: string) => {
    const needle = query.trim().toLowerCase()
    if (!needle) {
      return true
    }
    return [option.label, option.description ?? "", ...(option.keywords ?? [])].some((field) =>
      field.toLowerCase().includes(needle)
    )
  }, [])

  const selectedLabel = options.find((option) => option.value === value)?.label
  const hasValue = value !== ""

  return (
    <Combobox.Root
      items={items}
      filter={matchesOption}
      value={hasValue ? value : null}
      onValueChange={(next) => onValueChange(next ?? "")}
    >
      <Combobox.Trigger
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={cn(TRIGGER_CLASSES, triggerClassName)}
      >
        <span className={cn("flex-1 truncate text-left", !hasValue && "text-muted-foreground")}>
          {hasValue ? (selectedLabel ?? value) : placeholder}
        </span>
        <Combobox.Icon className="text-muted-foreground">
          <ChevronDownIcon className="size-4" />
        </Combobox.Icon>
      </Combobox.Trigger>

      <Combobox.Portal>
        <Combobox.Positioner side="bottom" align="start" sideOffset={4} className="isolate z-50">
          <Combobox.Popup
            className={cn(
              "relative isolate z-50 flex max-h-(--available-height) w-(--anchor-width) min-w-36 flex-col origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
              popupClassName
            )}
          >
            <div className="flex shrink-0 items-center gap-2 border-b px-2.5 py-2">
              <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
              <Combobox.Input
                placeholder={searchPlaceholder}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                  }
                }}
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>

            <Combobox.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </Combobox.Empty>

            <Combobox.List className="min-h-0 max-h-[min(20rem,var(--available-height))] overflow-y-auto overscroll-contain p-1">
              {(option: SelectOption) => (
                <Combobox.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="relative flex w-full cursor-default items-start gap-1.5 rounded-md py-1.5 pr-8 pl-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="break-words leading-5">{option.label}</span>
                    {option.description ? (
                      <span className="text-xs leading-4 text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                  <Combobox.ItemIndicator
                    render={
                      <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
                    }
                  >
                    <CheckIcon className="pointer-events-none size-4" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
