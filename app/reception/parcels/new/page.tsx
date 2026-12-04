"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { ParcelForm } from "@/components/parcels/parcel-form"
import { Button } from "@/components/ui/button"
import { useCollection } from "@/hooks/use-data"
import { createParcel, getParcels } from "@/services/parcel.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { ParcelInput } from "@/types"

export default function NewParcelPage() {
  const router = useRouter()
  const { data: parcels } = useCollection(getParcels, {
    storageKey: STORAGE_KEYS.parcels,
  })

  async function handleSubmit(input: ParcelInput) {
    await createParcel(input)
    toast.success("Parcel logged.")
    router.push("/reception/parcels")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/reception/parcels" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Parcels
      </Button>

      <ParcelForm
        existingParcelIds={parcels.map((parcel) => parcel.parcelId)}
        onSubmit={handleSubmit}
        submitLabel="Log parcel"
        onCancel={() => router.push("/reception/parcels")}
      />
    </>
  )
}