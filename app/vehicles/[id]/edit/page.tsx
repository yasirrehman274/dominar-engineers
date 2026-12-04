"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { VehicleForm } from "@/components/vehicles/vehicle-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import { getVehicleById, updateVehicle } from "@/services/vehicle.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { VehicleInput } from "@/types"

export default function EditVehiclePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const {
    data: vehicle,
    loading,
    error,
    refresh,
  } = useQuery(() => getVehicleById(id), {
    storageKey: STORAGE_KEYS.vehicles,
    enabled: Boolean(id),
  })

  async function handleSubmit(input: VehicleInput) {
    await updateVehicle(id, input)
    toast.success(`Vehicle "${input.registrationNumber}" updated.`)
    router.push(`/vehicles/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit vehicle" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!vehicle) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Vehicle not found"
        description="This record may have been removed."
        action={
          <Button nativeButton={false} render={<Link href="/vehicles" />}>
            Back to Vehicles
          </Button>
        }
      />
    )
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href={`/vehicles/${vehicle.id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Vehicle
      </Button>

      <VehicleForm
        initial={vehicle}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/vehicles/${id}`)}
      />
    </>
  )
}
