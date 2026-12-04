"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { NetworkDeviceTypeForm } from "@/components/network-device-types/network-device-type-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import {
  getNetworkDeviceTypeById,
  updateNetworkDeviceType,
} from "@/services/networkDeviceType.service"
import type { NetworkDeviceTypeInput } from "@/types"

export default function EditNetworkDeviceTypePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const { data, loading, error, refresh } = useQuery(() => getNetworkDeviceTypeById(id), {
    enabled: Boolean(id),
  })

  async function handleSubmit(input: NetworkDeviceTypeInput) {
    await updateNetworkDeviceType(id, input)
    toast.success(`Device type "${input.name}" updated.`)
    router.push("/settings/network-device-types")
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Network Device Type" />
        <ContentSkeleton className="h-64" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!data) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Device type not found"
        description="This record may have been removed."
        action={
          <Link
            href="/settings/network-device-types"
            className="text-sm font-medium underline underline-offset-4"
          >
            Back to Network Device Types
          </Link>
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
        render={<Link href="/settings/network-device-types" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Network Device Types
      </Button>
      <NetworkDeviceTypeForm
        initial={data}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push("/settings/network-device-types")}
      />
    </>
  )
}