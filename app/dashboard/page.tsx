"use client"

import { BoxesIcon, Building2Icon, HardDriveIcon, UsersIcon } from "lucide-react"

import { AssetOverview } from "@/components/dashboard/asset-overview"
import { EmployeeOverview } from "@/components/dashboard/employee-overview"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { StatCard } from "@/components/shared/stat-card"
import { PageHeader } from "@/components/shared/page-header"
import { ProgressBar } from "@/components/shared/progress-bar"
import { getDashboardStats } from "@/services/dashboard.service"
import { useQuery } from "@/hooks/use-data"
import { CURRENT_USER } from "@/lib/constants"
import { formatNumber, greetingForTime } from "@/lib/format"

export default function DashboardPage() {
  const { data, loading } = useQuery(getDashboardStats)
  const firstName = CURRENT_USER.name.split(" ")[0]

  return (
    <>
      <PageHeader
        title={`${greetingForTime()}, ${firstName}`}
        description="Here's what's happening across Dominar Engineers."
      />

      <section
        aria-label="Key figures"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          title="Total Employees"
          icon={UsersIcon}
          loading={loading}
          value={formatNumber(data?.totalEmployees ?? 0)}
          description={
            data ? `${formatNumber(data.activeEmployees)} currently active` : undefined
          }
          footer={
            data ? (
              <ProgressBar
                value={data.activeEmployees}
                max={Math.max(data.totalEmployees, 1)}
                className="mt-1"
                label="Active employees"
              />
            ) : null
          }
        />
        <StatCard
          title="Departments"
          icon={Building2Icon}
          loading={loading}
          value={formatNumber(data?.totalDepartments ?? 0)}
          description="Departments in the directory"
        />
        <StatCard
          title="Total Assets"
          icon={BoxesIcon}
          loading={loading}
          value={formatNumber(data?.totalAssets ?? 0)}
          description="Registered company equipment"
        />
        <StatCard
          title="Assigned Assets"
          icon={HardDriveIcon}
          loading={loading}
          value={formatNumber(data?.assignedAssets ?? 0)}
          description="Currently issued to employees"
          footer={
            data ? (
              <ProgressBar
                value={data.assignedAssets}
                max={Math.max(data.totalAssets, 1)}
                className="mt-1"
                label="Assigned assets"
              />
            ) : null
          }
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <EmployeeOverview />
        <AssetOverview />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RecentActivity />
        <QuickActions />
      </section>
    </>
  )
}
