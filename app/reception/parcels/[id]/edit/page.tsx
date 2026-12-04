"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { use } from "react"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { ParcelForm } from "@/components/parcels/parcel-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useCollection, useQuery } from "@/hooks/use-data"
import { getParcels, getParcelById, updateParcel } from "@/services/parcel.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { ParcelInput } from "@/types"

export default function EditParcelPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)

  const { data: parcel, loading, error, refresh } = useQuery(() => getParcelById(id), {
    storageKey: STORAGE_KEYS.parcels,
    enabled: Boolean(id),
  })
  const { data: parcels } = useCollection(getParcels, { storageKey: STORAGE_KEYS.parcels })

  async function handleSubmit(input: ParcelInput) {
    await updateParcel(id, input)
    toast.success(`Parcel "${input.parcelId}" updated.`)
    router.push(`/reception/parcels/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit parcel" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!parcel) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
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

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href={`/reception/parcels/${id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Parcel
      </Button>
      <ParcelForm
        initial={parcel}
        existingParcelIds={parcels
          .filter((item) => item.id !== id)
          .map((item) => item.parcelId)}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/reception/parcels/${id}`)}
      />
    </>
  )
}