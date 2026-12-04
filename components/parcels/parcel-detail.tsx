"use client"

import Link from "next/link"
import { PackageIcon, PencilIcon } from "lucide-react"

import { DetailList } from "@/components/shared/detail-list"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuery } from "@/hooks/use-data"
import { useDepartments, useEmployees } from "@/hooks/use-references"
import { getParcelById } from "@/services/parcel.service"
import { STORAGE_KEYS } from "@/lib/constants"
import { formatDate } from "@/lib/format"
import { PARCEL_STATUS_TONES } from "@/lib/status-tone"

export function ParcelDetail({ id }: { id: string }) {
  const { data: parcel, loading, error, refresh } = useQuery(() => getParcelById(id), {
    storageKey: STORAGE_KEYS.parcels,
  })
  const employees = useEmployees()
  const departments = useDepartments()

  const loadingParcel = loading || employees.loading || departments.loading

  if (loadingParcel) {
    return (
      <>
        <PageHeader title="Parcel" />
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

  if (!parcel) {
    return (
      <EmptyState
        icon={PackageIcon}
        title="Parcel not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/reception/parcels" />}>
            Back to Parcels
          </Button>
        }
      />
    )
  }

  const items = [
    { label: "Parcel ID", value: parcel.parcelId },
    { label: "Date Received", value: formatDate(parcel.date) },
    { label: "Courier", value: parcel.courier },
    { label: "Tracking Number", value: parcel.trackingNumber },
    { label: "Received From", value: parcel.receivedFrom },
    {
      label: "Recipient",
      value: parcel.receivedForEmployeeId ? (
        employees.byId.has(parcel.receivedForEmployeeId) ? (
          <Link
            href={`/employees/${parcel.receivedForEmployeeId}`}
            className="hover:underline"
          >
            {employees.labelOf(parcel.receivedForEmployeeId)}
          </Link>
        ) : (
          "Deleted employee"
        )
      ) : (
        "General delivery"
      ),
    },
    { label: "Department", value: departments.labelOf(parcel.departmentId, "General") },
    { label: "Received By", value: employees.labelOf(parcel.receivedByEmployeeId, "Not recorded") },
    { label: "Status", value: parcel.status },
  ]

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/reception/parcels" />}
        className="w-fit"
      >
        Back to Parcels
      </Button>

      <PageHeader
        title={parcel.parcelId}
        description={`${parcel.courier} · ${formatDate(parcel.date)}`}
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/reception/parcels/${parcel.id}/edit`} />}
          >
            <PencilIcon />
            Edit Parcel
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <PackageIcon className="size-4 text-muted-foreground" />
            Parcel Information
          </CardTitle>
          <StatusBadge status={parcel.status} tone={PARCEL_STATUS_TONES[parcel.status]} />
        </CardHeader>
        <CardContent>
          <DetailList columns={3} items={items} />
          {parcel.remarks ? (
            <div className="mt-6 flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">Remarks</span>
              <p className="text-sm text-foreground">{parcel.remarks}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </>
  )
}