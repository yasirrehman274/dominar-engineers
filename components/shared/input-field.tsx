"use client"

import * as React from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FieldMessage } from "@/components/shared/select-field"
import { cn } from "cn"

export interface InputFieldProps {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  type?: React.HTMLInputTypeAttribute
  placeholder?: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  readOnly?: boolean
  autoComplete?: string
  min?: string | number
  max?: string | number
  maxLength?: number
}

export function InputField({
  id,
  label,
  value,
  onValueChange,
  type = "text",
  placeholder,
  required,
  error,
  hint,
  className,
  readOnly,
  autoComplete,
  min,
  max,
  maxLength,
}: InputFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        readOnly={readOnly}
        autoComplete={autoComplete}
        min={min}
        max={max}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(readOnly && "bg-muted/60 text-muted-foreground")}
      />
      <FieldMessage error={error} hint={hint} />
    </div>
  )
}

export interface TextareaFieldProps {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  rows?: number
}

export function TextareaField({
  id,
  label,
  value,
  onValueChange,
  placeholder,
  required,
  error,
  hint,
  className,
  rows = 3,
}: TextareaFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </Label>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <FieldMessage error={error} hint={hint} />
    </div>
  )
}
