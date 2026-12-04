"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { NetworkDeviceForm } from "@/components/network/network-device-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import { getNetworkDeviceById, updateNetworkDevice } from "@/services/network.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { NetworkDeviceInput } from "@/types"

export default function EditNetworkDevicePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const {
    data: device,
    loading,
    error,
    refresh,
  } = useQuery(() => getNetworkDeviceById(id), {
    storageKey: STORAGE_KEYS.networkDevices,
    enabled: Boolean(id),
  })

  async function handleSubmit(input: NetworkDeviceInput) {
    await updateNetworkDevice(id, input)
    toast.success(`Network device "${input.deviceName}" updated.`)
    router.push(`/network/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit network device" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!device) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Network device not found"
        description="This record may have been removed."
        action={
          <Button nativeButton={false} render={<Link href="/network" />}>
            Back to Network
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
        render={<Link href={`/network/${device.id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Device
      </Button>

      <NetworkDeviceForm
        initial={device}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/network/${id}`)}
      />
    </>
  )
}