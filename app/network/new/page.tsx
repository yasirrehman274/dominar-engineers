"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { NetworkDeviceForm } from "@/components/network/network-device-form"
import { Button } from "@/components/ui/button"
import { createNetworkDevice } from "@/services/network.service"
import type { NetworkDeviceInput } from "@/types"

export default function NewNetworkDevicePage() {
  const router = useRouter()

  async function handleSubmit(input: NetworkDeviceInput) {
    const device = await createNetworkDevice(input)
    toast.success(`Network device "${device.deviceName}" registered.`)
    router.push("/network")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/network" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Network
      </Button>

      <NetworkDeviceForm
        onSubmit={handleSubmit}
        submitLabel="Register device"
        onCancel={() => router.push("/network")}
      />
    </>
  )
}