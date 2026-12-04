"use client"

import Link from "next/link"
import { UsersIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ProgressBar } from "@/components/shared/progress-bar"
import { getDepartmentHeadcount } from "@/services/dashboard.service"
import { useCollection } from "@/hooks/use-data"
import { formatNumber } from "@/lib/format"

const VISIBLE_ROWS = 6

export function EmployeeOverview() {
  const { data, loading, error } = useCollection(getDepartmentHeadcount)

  const total = data.reduce((sum, entry) => sum + entry.count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Employees by Department</CardTitle>
        <CardDescription>
          Headcount across {data.length} department{data.length === 1 ? "" : "s"}.
        </CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" render={<Link href="/departments" />}>
            View all
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {loading ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {Array.from({ length: VISIBLE_ROWS }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="h-3 flex-1" />
                <Skeleton className="h-3 w-8" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No departments yet.</p>
        ) : (
          <>
            <ul className="flex flex-col gap-3">
              {data.slice(0, VISIBLE_ROWS).map((entry) => (
                <li key={entry.departmentId} className="flex items-center gap-3">
                  <span className="w-40 shrink-0 truncate text-sm text-foreground">
                    {entry.name}
                  </span>
                  <ProgressBar
                    value={entry.count}
                    max={total}
                    className="flex-1"
                    label={`${entry.name}: ${entry.count} employees`}
                  />
                  <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums">
                    {formatNumber(entry.count)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <UsersIcon className="size-3.5" />
              {formatNumber(total)} employees on record
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
