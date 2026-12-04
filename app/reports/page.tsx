"use client"

import * as React from "react"
import {
  BoxesIcon,
  Building2Icon,
  ClipboardListIcon,
  HardDriveIcon,
  LayoutDashboardIcon,
  PackageIcon,
  UserRoundCheckIcon,
  UsersIcon,
} from "lucide-react"

import { cn } from "cn"
import { PageHeader } from "@/components/shared/page-header"
import { PrintButton } from "@/components/reports/report-actions"
import { OverviewReport } from "@/components/reports/overview-report"
import { EmployeeReport } from "@/components/reports/employee-report"
import { DepartmentReport } from "@/components/reports/department-report"
import { DesignationReport } from "@/components/reports/designation-report"
import { AssetReport } from "@/components/reports/asset-report"
import { AssignmentReport } from "@/components/reports/assignment-report"
import { VisitorReport } from "@/components/reports/visitor-report"
import { ParcelReport } from "@/components/reports/parcel-report"

type ReportTab =
  | "overview"
  | "employees"
  | "departments"
  | "designations"
  | "assets"
  | "assignments"
  | "visitors"
  | "parcels"

const TABS: { id: ReportTab; label: string; icon: typeof UsersIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
  { id: "employees", label: "Employees", icon: UsersIcon },
  { id: "departments", label: "Departments", icon: Building2Icon },
  { id: "designations", label: "Designations", icon: ClipboardListIcon },
  { id: "assets", label: "Assets", icon: BoxesIcon },
  { id: "assignments", label: "Assignments", icon: HardDriveIcon },
  { id: "visitors", label: "Visitors", icon: UserRoundCheckIcon },
  { id: "parcels", label: "Parcels", icon: PackageIcon },
]

function renderReport(tab: ReportTab) {
  switch (tab) {
    case "employees":
      return <EmployeeReport />
    case "departments":
      return <DepartmentReport />
    case "designations":
      return <DesignationReport />
    case "assets":
      return <AssetReport />
    case "assignments":
      return <AssignmentReport />
    case "visitors":
      return <VisitorReport />
    case "parcels":
      return <ParcelReport />
    case "overview":
    default:
      return <OverviewReport />
  }
}

export default function ReportsPage() {
  const [tab, setTab] = React.useState<ReportTab>("overview")

  return (
    <>
      <PageHeader
        title="Reports"
        description="Aggregated, filterable views across people, equipment, assignments and the front desk."
        actions={<PrintButton />}
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Report sections">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            onClick={() => setTab(entry.id)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
              tab === entry.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            )}
          >
            <entry.icon className="size-4" />
            {entry.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-6">{renderReport(tab)}</div>
    </>
  )
}