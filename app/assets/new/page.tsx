"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { AssetForm } from "@/components/assets/asset-form"
import { Button } from "@/components/ui/button"
import { useCollection } from "@/hooks/use-data"
import { createAsset, getAssets } from "@/services/asset.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { AssetInput } from "@/types"

export default function NewAssetPage() {
  const router = useRouter()
  const { data: assets } = useCollection(getAssets, { storageKey: STORAGE_KEYS.assets })

  async function handleSubmit(input: AssetInput) {
    await createAsset(input)
    toast.success(`Asset "${input.assetId}" added.`)
    router.push("/assets")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/assets" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Assets
      </Button>

      <AssetForm
        existingAssetIds={assets.map((asset) => asset.assetId)}
        onSubmit={handleSubmit}
        submitLabel="Create asset"
        onCancel={() => router.push("/assets")}
      />
    </>
  )
}