import Link from "next/link"
import {
  BoxesIcon,
  HardDriveIcon,
  PlusIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "cn"

interface QuickAction {
  label: string
  description: string
  href: string
  icon: LucideIcon
}

const actions: QuickAction[] = [
  {
    label: "Add Employee",
    description: "Create a new staff record",
    href: "/employees/new",
    icon: UsersIcon,
  },
  {
    label: "Add Asset",
    description: "Register company equipment",
    href: "/assets/new",
    icon: BoxesIcon,
  },
  {
    label: "Assign Asset",
    description: "Hand over an available asset",
    href: "/asset-assignments",
    icon: HardDriveIcon,
  },
  {
    label: "Add Visitor",
    description: "Log a visitor at reception",
    href: "/reception/visitors/new",
    icon: UserRoundIcon,
  },
]

export function QuickActions({ className }: { className?: string }) {
  return (
    <Card className={cn("h-full", className)}>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks for the front desk and admin office.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        {actions.map((action) => (
          <Link
            key={action.href + action.label}
            href={action.href}
            className="flex items-center gap-3 rounded-lg border bg-background p-3 transition-colors hover:bg-muted/60"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <action.icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-1 text-sm font-medium">
                <PlusIcon className="size-3 text-muted-foreground" />
                {action.label}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {action.description}
              </span>
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
