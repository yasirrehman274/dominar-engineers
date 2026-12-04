"use client"

import Link from "next/link"
import { LogInIcon, LogOutIcon, PackageIcon, PlusIcon, UserRoundIcon } from "lucide-react"
import { toast } from "sonner"

import { ReceptionStats } from "@/components/reception/reception-stats"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useCollection } from "@/hooks/use-data"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import { getParcelsForDate, updateParcelStatus } from "@/services/parcel.service"
import {
  checkInVisitor,
  checkOutVisitor,
  getVisitorsForDate,
} from "@/services/visitor.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatDateTime, formatDate, todayIso } from "@/lib/format"
import { PARCEL_STATUS_TONES, VISITOR_STATUS_TONES } from "@/lib/status-tone"
import type { Parcel, Visitor } from "@/types"

export default function ReceptionPage() {
  const today = todayIso()
  const {
    data: visitors,
    loading: visitorsLoading,
    error: visitorsError,
    refresh: refreshVisitors,
  } = useCollection(() => getVisitorsForDate(today), { storageKey: STORAGE_KEYS.visitors })
  const {
    data: parcels,
    loading: parcelsLoading,
    error: parcelsError,
    refresh: refreshParcels,
  } = useCollection(() => getParcelsForDate(today), { storageKey: STORAGE_KEYS.parcels })
  const employees = useEmployees()
  const departments = useDepartments()

  async function handleCheckIn(visitor: Visitor) {
    await checkInVisitor(visitor.id)
    toast.success(`${visitor.name} checked in.`)
  }

  async function handleCheckOut(visitor: Visitor) {
    await checkOutVisitor(visitor.id)
    toast.success(`${visitor.name} checked out.`)
  }

  async function handleDeliver(parcel: Parcel) {
    await updateParcelStatus(parcel.id, "Delivered")
    toast.success(`${parcel.parcelId} marked as delivered.`)
  }

  return (
    <>
      <PageHeader
        title="Reception"
        description="Front desk overview of today's visitors and parcels."
        actions={
          <>
            <Button render={<Link href="/reception/visitors/new" />}>
              <PlusIcon />
              Add Visitor
            </Button>
            <Button variant="outline" render={<Link href="/reception/parcels/new" />}>
              <PlusIcon />
              Add Parcel
            </Button>
          </>
        }
      />

      <ReceptionStats />

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRoundIcon className="size-4 text-muted-foreground" />
              Today&apos;s Visitors
            </CardTitle>
          </CardHeader>
          <CardContent>
            {visitorsError ? (
              <ErrorState message={visitorsError} onRetry={refreshVisitors} />
            ) : visitorsLoading ? (
              <TableSkeleton rows={4} columns={4} />
            ) : visitors.length === 0 ? (
              <EmptyState
                icon={UserRoundIcon}
                title="No visitors today"
                description="Nothing has been logged at the desk yet."
                action={
                  <Button render={<Link href="/reception/visitors/new" />}>
                    <PlusIcon />
                    Add Visitor
                  </Button>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Visitor</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead className="w-24">Status</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visitors.map((visitor) => (
                    <TableRow key={visitor.id}>
                      <TableCell>
                        <span className="font-medium">{visitor.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          to see {employees.labelOf(visitor.personToMeetEmployeeId)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {visitor.checkIn ? formatDateTime(visitor.checkIn) : "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={visitor.status}
                          tone={VISITOR_STATUS_TONES[visitor.status]}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        {visitor.status === "Expected" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void handleCheckIn(visitor)}
                          >
                            <LogInIcon />
                            Check in
                          </Button>
                        ) : visitor.status === "Inside" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void handleCheckOut(visitor)}
                          >
                            <LogOutIcon />
                            Check out
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">Done</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PackageIcon className="size-4 text-muted-foreground" />
              Today&apos;s Parcels
            </CardTitle>
          </CardHeader>
          <CardContent>
            {parcelsError ? (
              <ErrorState message={parcelsError} onRetry={refreshParcels} />
            ) : parcelsLoading ? (
              <TableSkeleton rows={4} columns={4} />
            ) : parcels.length === 0 ? (
              <EmptyState
                icon={PackageIcon}
                title="No parcels today"
                description="Nothing has been received at the desk yet."
                action={
                  <Button variant="outline" render={<Link href="/reception/parcels/new" />}>
                    <PlusIcon />
                    Add Parcel
                  </Button>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Parcel</TableHead>
                    <TableHead>For</TableHead>
                    <TableHead className="w-28">Status</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parcels.map((parcel) => {
                    const recipient = parcel.receivedForEmployeeId
                      ? employees.labelOf(parcel.receivedForEmployeeId)
                      : parcel.departmentId
                        ? departments.labelOf(parcel.departmentId, "General")
                        : "General"
                    return (
                      <TableRow key={parcel.id}>
                        <TableCell>
                          <span className="font-mono text-xs font-medium">
                            {parcel.parcelId}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {parcel.courier} · {parcel.trackingNumber}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {recipient}
                          <span className="block text-xs">{formatDate(parcel.date)}</span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={parcel.status}
                            tone={PARCEL_STATUS_TONES[parcel.status]}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          {parcel.status === "Pending" || parcel.status === "Received" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void handleDeliver(parcel)}
                            >
                              Deliver
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">Done</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  )
}