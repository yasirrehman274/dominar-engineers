"use client"

import { BanIcon, CircleCheckIcon, PencilIcon } from "lucide-react"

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
import { formatNumber } from "@/lib/format"
import { RECORD_STATUS_TONES } from "@/lib/status-tone"
import type { AssetTypeWithCount } from "@/types"

export function AssetTypeTable({
  assetTypes,
  startIndex = 0,
  onToggleStatus,
}: {
  assetTypes: AssetTypeWithCount[]
  startIndex?: number
  onToggleStatus: (type: AssetTypeWithCount) => void
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Asset types with their status and how many assets use each type
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead>Asset Type</TableHead>
          <TableHead className="w-32 text-right">Assets</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assetTypes.map((type, index) => {
          const isActive = type.status === "Active"
          return (
            <TableRow key={type.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell className="font-medium text-foreground">{type.name}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(type.assetCount)}
              </TableCell>
              <TableCell>
                <StatusBadge status={type.status} tone={RECORD_STATUS_TONES[type.status]} />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${type.name}`}
                  actions={[
                    {
                      label: "Edit Asset Type",
                      icon: PencilIcon,
                      href: `/settings/asset-types/${type.id}/edit`,
                    },
                    isActive
                      ? {
                          label: "Deactivate",
                          icon: BanIcon,
                          variant: "destructive",
                          onSelect: () => onToggleStatus(type),
                        }
                      : {
                          label: "Activate",
                          icon: CircleCheckIcon,
                          onSelect: () => onToggleStatus(type),
                        },
                  ]}
                />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}