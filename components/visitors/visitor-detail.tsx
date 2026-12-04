"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { LogInIcon, LogOutIcon, PencilIcon, UserRoundIcon } from "lucide-react"
import { toast } from "sonner"

import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuery } from "@/hooks/use-data"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import { checkInVisitor, checkOutVisitor, getVisitorById } from "@/services/visitor.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatDate, formatDateTime, initialsOf } from "@/lib/format"
import { VISITOR_STATUS_TONES } from "@/lib/status-tone"

export function VisitorDetail({ id }: { id: string }) {
  const {
    data: visitor,
    loading,
    error,
    refresh,
  } = useQuery(() => getVisitorById(id), { storageKey: STORAGE_KEYS.visitors })
  const employees = useEmployees()
  const departments = useDepartments()

  const loadingVisitor = loading || employees.loading || departments.loading

  if (loadingVisitor) {
    return (
      <>
        <PageHeader title="Visitor" />
        <Card>
          <CardContent>
            <TableSkeleton rows={4} columns={3} />
          </CardContent>
        </Card>
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!visitor) {
    return (
      <EmptyState
        icon={UserRoundIcon}
        title="Visitor not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/reception/visitors" />}>
            Back to Visitors
          </Button>
        }
      />
    )
  }

  const person = employees.byId.get(visitor.personToMeetEmployeeId)
  const department = person ? departments.byId.get(person.departmentId) : undefined

  const information: { label: string; value: ReactNode }[] = [
    { label: "Visitor ID", value: visitor.visitorId },
    { label: "Name", value: visitor.name },
    { label: "Contact No.", value: visitor.phone },
    { label: "CNIC", value: visitor.cnic || "Not provided" },
    {
      label: "Person to Meet",
      value: person ? (
        <Link href={`/employees/${person.id}`} className="hover:underline">
          {person.name}
          <span className="ml-1 text-xs text-muted-foreground">({person.employeeId})</span>
        </Link>
      ) : (
        "Employee record unavailable"
      ),
    },
    { label: "Department", value: department?.name ?? "Unknown department" },
    { label: "Purpose", value: visitor.purpose },
    { label: "Visit Date", value: formatDate(visitor.checkIn) },
    { label: "Check-In", value: formatDateTime(visitor.checkIn) },
    { label: "Check-Out", value: formatDateTime(visitor.checkOut) },
  ]

  if (visitor.remarks) {
    information.push({ label: "Notes", value: visitor.remarks })
  }

  async function handleCheckIn() {
    if (!visitor) return
    await checkInVisitor(visitor.id)
    toast.success(`${visitor.name} checked in.`)
    refresh()
  }

  async function handleCheckOut() {
    if (!visitor) return
    await checkOutVisitor(visitor.id)
    toast.success(`${visitor.name} checked out.`)
    refresh()
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/reception/visitors" />}
        className="w-fit"
      >
        Back to Visitors
      </Button>

      <PageHeader
        title={visitor.name}
        description={`${department?.name ?? "Unknown department"} · ${person?.name ?? "Host unavailable"}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {visitor.status === "Expected" ? (
              <Button variant="outline" onClick={handleCheckIn}>
                <LogInIcon />
                Check In
              </Button>
            ) : null}
            {visitor.status === "Inside" ? (
              <Button variant="outline" onClick={handleCheckOut}>
                <LogOutIcon />
                Check Out
              </Button>
            ) : null}
            <Button
              nativeButton={false}
              render={<Link href={`/reception/visitors/${visitor.id}/edit`} />}
            >
              <PencilIcon />
              Edit Visitor
            </Button>
          </div>
        }
      />

      <div className="grid gap-4">
        <Card>
          <CardContent className="flex items-center gap-5">
            <Avatar className="size-16 shrink-0">
              <AvatarFallback className="text-lg">
                {initialsOf(visitor.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="font-heading text-lg font-semibold">{visitor.name}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">
                  {visitor.visitorId}
                </span>
                <StatusBadge
                  status={visitor.status}
                  tone={VISITOR_STATUS_TONES[visitor.status]}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Visitor Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList columns={3} items={information} />
          </CardContent>
        </Card>
      </div>
    </>
  )
}