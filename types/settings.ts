export interface CompanySettings {
  companyName: string
  shortName: string
  subtitle: string
  address: string
  phone: string
  email: string
  /** Prefix used as the reference format when an admin types a new employee ID. */
  employeeIdPrefix: string
  /** Prefix used as the reference format when an admin types a new asset ID. */
  assetIdPrefix: string
  currency: string
}

export type CompanySettingsInput = Omit<CompanySettings, "shortName">
