"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { AssetForm } from "@/components/assets/asset-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useCollection, useQuery } from "@/hooks/use-data"
import { getAssetById, getAssets, updateAsset } from "@/services/asset.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { AssetInput } from "@/types"

export default function EditAssetPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const { data: asset, loading, error, refresh } = useQuery(() => getAssetById(id), {
    enabled: Boolean(id),
  })
  const { data: allAssets } = useCollection(getAssets, { storageKey: STORAGE_KEYS.assets })

  async function handleSubmit(input: AssetInput) {
    await updateAsset(id, input)
    toast.success(`Asset "${input.assetId}" updated.`)
    router.push(`/assets/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit asset" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!asset) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Asset not found"
        description="This record may have been deleted."
        action={
          <Link href="/assets" className="text-sm font-medium underline underline-offset-4">
            Back to Assets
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
        render={<Link href={`/assets/${id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Asset
      </Button>
      <AssetForm
        initial={asset}
        existingAssetIds={allAssets
          .filter((item) => item.id !== id)
          .map((item) => item.assetId)}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/assets/${id}`)}
      />
    </>
  )
}