"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { AssetTypeForm } from "@/components/asset-types/asset-type-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import { getAssetTypeById, updateAssetType } from "@/services/assetType.service"
import type { AssetTypeInput } from "@/types"

export default function EditAssetTypePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const { data: assetType, loading, error, refresh } = useQuery(() => getAssetTypeById(id), {
    enabled: Boolean(id),
  })

  async function handleSubmit(input: AssetTypeInput) {
    await updateAssetType(id, input)
    toast.success(`Asset type "${input.name}" updated.`)
    router.push("/settings/asset-types")
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit asset type" />
        <ContentSkeleton className="h-72" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!assetType) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Asset type not found"
        description="This record may have been removed."
        action={
          <Link
            href="/settings/asset-types"
            className="text-sm font-medium underline underline-offset-4"
          >
            Back to Asset Types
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
        render={<Link href="/settings/asset-types" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Asset Types
      </Button>
      <AssetTypeForm
        initial={assetType}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push("/settings/asset-types")}
      />
    </>
  )
}