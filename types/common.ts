/** Option shape consumed by every select control in the app. */
export interface SelectOption<TValue extends string = string> {
  label: string
  value: TValue
  /** Optional secondary line, e.g. the printed ID next to an employee name. */
  description?: string
  keywords?: string[]
  disabled?: boolean
}
