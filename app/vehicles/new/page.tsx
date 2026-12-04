"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { VehicleForm } from "@/components/vehicles/vehicle-form"
import { Button } from "@/components/ui/button"
import { createVehicle } from "@/services/vehicle.service"
import type { VehicleInput } from "@/types"

export default function NewVehiclePage() {
  const router = useRouter()

  async function handleSubmit(input: VehicleInput) {
    const vehicle = await createVehicle(input)
    toast.success(`Vehicle "${vehicle.registrationNumber}" added.`)
    router.push(`/vehicles/${vehicle.id}`)
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/vehicles" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Vehicles
      </Button>

      <VehicleForm
        onSubmit={handleSubmit}
        submitLabel="Add vehicle"
        onCancel={() => router.push("/vehicles")}
      />
    </>
  )
}
