"use client"

import Link from "next/link"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { RowActions } from "@/components/shared/row-actions"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ASSET_CONDITION_TONES, ASSET_STATUS_TONES } from "@/lib/status-tone"
import type { Asset } from "@/types"

export function AssetTable({
  assets,
  startIndex = 0,
  onDelete,
}: {
  assets: Asset[]
  /** Zero-based offset of the first row, so row numbers continue across pages. */
  startIndex?: number
  onDelete?: (asset: Asset) => void
}) {
  return (
    <Table className="table-fixed">
      <TableCaption className="sr-only">
        Assets with type, brand, model, serial number, condition and status
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead className="w-28 truncate">Asset ID</TableHead>
          <TableHead className="truncate">Asset Type</TableHead>
          <TableHead className="truncate">Brand</TableHead>
          <TableHead className="truncate">Model</TableHead>
          <TableHead className="w-36 truncate">Serial Number</TableHead>
          <TableHead className="w-28">Condition</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-28 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset, index) => (
          <TableRow key={asset.id}>
            <TableCell className="text-muted-foreground tabular-nums">
              {startIndex + index + 1}
            </TableCell>
            <TableCell className="truncate">
              <Link
                href={`/assets/${asset.id}`}
                title={asset.assetId}
                className="font-mono text-xs font-medium text-foreground hover:underline"
              >
                {asset.assetId}
              </Link>
            </TableCell>
            <TableCell className="truncate text-muted-foreground" title={asset.category}>
              {asset.category}
            </TableCell>
            <TableCell className="truncate" title={asset.brand}>
              {asset.brand}
            </TableCell>
            <TableCell className="truncate text-muted-foreground" title={asset.model}>
              {asset.model}
            </TableCell>
            <TableCell
              className="truncate font-mono text-xs text-muted-foreground"
              title={asset.serialNumber}
            >
              {asset.serialNumber}
            </TableCell>
            <TableCell>
              <StatusBadge
                status={asset.condition}
                tone={ASSET_CONDITION_TONES[asset.condition]}
              />
            </TableCell>
            <TableCell>
              <StatusBadge status={asset.status} tone={ASSET_STATUS_TONES[asset.status]} />
            </TableCell>
            <TableCell className="text-right">
              <RowActions
                label={`Actions for ${asset.assetId}`}
                actions={[
                  {
                    label: "View Asset",
                    icon: EyeIcon,
                    href: `/assets/${asset.id}`,
                  },
                  {
                    label: "Edit Asset",
                    icon: PencilIcon,
                    href: `/assets/${asset.id}/edit`,
                  },
                  {
                    label: "Delete Asset",
                    icon: Trash2Icon,
                    variant: "destructive",
                    hidden: !onDelete,
                    onSelect: () => onDelete?.(asset),
                  },
                ]}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}