"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { AssetTypeForm } from "@/components/asset-types/asset-type-form"
import { Button } from "@/components/ui/button"
import { createAssetType } from "@/services/assetType.service"
import type { AssetTypeInput } from "@/types"

export default function NewAssetTypePage() {
  const router = useRouter()

  async function handleSubmit(input: AssetTypeInput) {
    await createAssetType(input)
    toast.success(`Asset type "${input.name}" created.`)
    router.push("/settings/asset-types")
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
        onSubmit={handleSubmit}
        submitLabel="Create asset type"
        onCancel={() => router.push("/settings/asset-types")}
      />
    </>
  )
}