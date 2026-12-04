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
import type { NetworkDeviceTypeWithCount } from "@/types"

export function NetworkDeviceTypeTable({
  deviceTypes,
  startIndex = 0,
  onToggleStatus,
}: {
  deviceTypes: NetworkDeviceTypeWithCount[]
  startIndex?: number
  onToggleStatus: (type: NetworkDeviceTypeWithCount) => void
}) {
  return (
    <Table>
      <TableCaption className="sr-only">
        Network device types with their status and how many devices use each type
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">Sr. No.</TableHead>
          <TableHead>Device Type</TableHead>
          <TableHead className="w-32 text-right">Devices</TableHead>
          <TableHead className="w-28">Status</TableHead>
          <TableHead className="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deviceTypes.map((type, index) => {
          const isActive = type.status === "Active"
          return (
            <TableRow key={type.id}>
              <TableCell className="text-muted-foreground tabular-nums">
                {startIndex + index + 1}
              </TableCell>
              <TableCell className="font-medium">{type.name}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(type.deviceCount)}
              </TableCell>
              <TableCell>
                <StatusBadge status={type.status} tone={RECORD_STATUS_TONES[type.status]} />
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  label={`Actions for ${type.name}`}
                  actions={[
                    {
                      label: "Edit Device Type",
                      icon: PencilIcon,
                      href: `/settings/network-device-types/${type.id}/edit`,
                    },
                    {
                      label: isActive ? "Deactivate Device Type" : "Activate Device Type",
                      icon: isActive ? BanIcon : CircleCheckIcon,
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