"use client"

import { SearchableSelect } from "@/components/shared/searchable-select"
import { Label } from "@/components/ui/label"
import { cn } from "cn"
import type { SelectOption } from "@/types"

export function FieldMessage({ error, hint }: { error?: string; hint?: string }) {
  if (error) {
    return <p className="text-xs text-destructive">{error}</p>
  }
  if (hint) {
    return <p className="text-xs text-muted-foreground">{hint}</p>
  }
  return null
}

export interface FilterSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  ariaLabel: string
  className?: string
}

/** Compact searchable filter dropdown used in the toolbar above every data table. */
export function FilterSelect({
  value,
  onValueChange,
  options,
  placeholder,
  ariaLabel,
  className,
}: FilterSelectProps) {
  return (
    <SearchableSelect
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      triggerClassName={cn("h-8 w-full min-w-36 sm:w-auto", className)}
    />
  )
}

export interface SelectFieldProps {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  popupClassName?: string
  searchPlaceholder?: string
  emptyMessage?: string
}

/** Labelled searchable select used by every form in the app. */
export function SelectField({
  id,
  label,
  value,
  onValueChange,
  options,
  placeholder,
  required,
  error,
  hint,
  className,
  popupClassName,
  searchPlaceholder,
  emptyMessage,
}: SelectFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </Label>
      <SearchableSelect
        id={id}
        value={value}
        onValueChange={onValueChange}
        options={options}
        placeholder={placeholder}
        invalid={Boolean(error)}
        triggerClassName="h-8 w-full"
        popupClassName={popupClassName}
        searchPlaceholder={searchPlaceholder}
        emptyMessage={emptyMessage}
      />
      <FieldMessage error={error} hint={hint} />
    </div>
  )
}
