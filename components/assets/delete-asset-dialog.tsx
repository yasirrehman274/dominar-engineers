"use client"

import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { deleteAsset, getAssetDeletionBlockReason } from "@/services/asset.service"
import type { Asset } from "@/types"

/**
 * Destructive confirmation for deleting an asset.
 *
 * Before offering the destructive action it checks assignment dependencies, so
 * an asset that is still issued (or has handover history) is blocked with a
 * clear message and the dialog can only be closed.
 */
export function DeleteAssetDialog({
  asset,
  open,
  onOpenChange,
  onDeleted,
}: {
  asset: Asset | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void | Promise<void>
}) {
  const [blockReason, setBlockReason] = React.useState<string | null>(null)
  const [checking, setChecking] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  const assetId = asset?.id

  React.useEffect(() => {
    if (!open || !assetId) {
      return
    }
    let active = true

    async function check() {
      setBlockReason(null)
      setChecking(true)
      try {
        const reason = await getAssetDeletionBlockReason(assetId as string)
        if (active) {
          setBlockReason(reason)
        }
      } catch (error) {
        if (active) {
          setBlockReason(
            error instanceof Error ? error.message : "Unable to check this asset right now."
          )
        }
      } finally {
        if (active) {
          setChecking(false)
        }
      }
    }

    void check()
    return () => {
      active = false
    }
  }, [open, assetId])

  async function handleDelete() {
    if (!asset) {
      return
    }
    setDeleting(true)
    try {
      await deleteAsset(asset.id)
      toast.success("Asset deleted successfully.")
      await onDeleted()
    } catch (error) {
      // Surface the failure inline and keep the asset untouched.
      setBlockReason(
        error instanceof Error ? error.message : "The asset could not be deleted."
      )
    } finally {
      setDeleting(false)
    }
  }

  const blocked = Boolean(blockReason)
  const brandModel = asset ? [asset.brand, asset.model].filter(Boolean).join(" ") : ""

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Asset?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>

        {asset ? (
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/40 p-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Asset ID</span>
              <span className="font-mono text-xs font-medium">{asset.assetId}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Asset Type</span>
              <span className="font-medium">{asset.category}</span>
            </div>
            {brandModel ? (
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Brand / Model</span>
                <span className="font-medium">{brandModel}</span>
              </div>
            ) : null}
          </div>
        ) : null}

        {blocked ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
            <span>{blockReason}</span>
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>
            {blocked ? "Close" : "Cancel"}
          </AlertDialogCancel>
          {blocked ? null : (
            <AlertDialogAction
              variant="destructive"
              disabled={checking || deleting}
              onClick={(event) => {
                event.preventDefault()
                void handleDelete()
              }}
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}