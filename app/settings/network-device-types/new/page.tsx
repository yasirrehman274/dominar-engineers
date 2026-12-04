"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { NetworkDeviceTypeForm } from "@/components/network-device-types/network-device-type-form"
import { Button } from "@/components/ui/button"
import { createNetworkDeviceType } from "@/services/networkDeviceType.service"
import type { NetworkDeviceTypeInput } from "@/types"

export default function NewNetworkDeviceTypePage() {
  const router = useRouter()

  async function handleSubmit(input: NetworkDeviceTypeInput) {
    await createNetworkDeviceType(input)
    toast.success(`Device type "${input.name}" created.`)
    router.push("/settings/network-device-types")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/settings/network-device-types" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Network Device Types
      </Button>

      <NetworkDeviceTypeForm
        onSubmit={handleSubmit}
        submitLabel="Create device type"
        onCancel={() => router.push("/settings/network-device-types")}
      />
    </>
  )
}