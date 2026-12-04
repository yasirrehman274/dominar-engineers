"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BellIcon,
  ChevronRightIcon,
  LogOutIcon,
  SearchIcon,
  SettingsIcon,
  UserRoundIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { CURRENT_USER } from "@/lib/constants"
import { initialsOf } from "@/lib/format"
import { buildBreadcrumbs } from "@/lib/navigation"

const notifications = [
  {
    id: "notification-1",
    title: "DE-LAP-006 is under repair",
    detail: "Acer Aspire 5 A515-57G · hinge replacement in progress",
    time: "Today, 09:20",
  },
  {
    id: "notification-2",
    title: "Parcel DE-PCL-001 still pending",
    detail: "Leopards · replacement RAM modules for server upgrade",
    time: "Today, 08:45",
  },
  {
    id: "notification-3",
    title: "4 visitors currently inside",
    detail: "Reception desk asked to confirm expected arrivals",
    time: "Today, 08:10",
  },
]

export function Topbar() {
  const pathname = usePathname()
  const breadcrumbs = buildBreadcrumbs(pathname)

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <SidebarTrigger className="-ml-1" />

      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 md:flex">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1
          return (
            <React.Fragment key={`${crumb.href}-${index}`}>
              {index > 0 ? (
                <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
              ) : null}
              {isLast ? (
                <span className="truncate text-sm font-medium text-foreground">
                  {crumb.title}
                </span>
              ) : (
                <Link
                  href={crumb.href ?? "/"}
                  className="truncate text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.title}
                </Link>
              )}
            </React.Fragment>
          )
        })}
      </nav>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="hidden w-56 justify-start gap-2 text-muted-foreground sm:flex"
          aria-label="Search (coming soon)"
        >
          <SearchIcon className="size-3.5" />
          <span className="font-normal">Search records</span>
          <kbd className="ml-auto rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium">
            ⌘K
          </kbd>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Notifications"
                className="relative text-muted-foreground"
              />
            }
          >
            <BellIcon />
            <span className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              Notifications
              <Badge variant="secondary" className="ml-2">
                {notifications.length}
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex-col items-start gap-0.5 py-2"
              >
                <span className="text-sm font-medium">{notification.title}</span>
                <span className="text-xs text-muted-foreground">
                  {notification.detail}
                </span>
                <span className="text-xs text-muted-foreground">{notification.time}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="sm" className="h-8 gap-2 px-1.5" />
            }
          >
            <Avatar size="sm">
              <AvatarFallback>{initialsOf(CURRENT_USER.name)}</AvatarFallback>
            </Avatar>
            <span className="hidden text-left leading-tight sm:flex">
              <span className="block text-xs font-medium">{CURRENT_USER.name}</span>
              <span className="block text-xs text-muted-foreground">
                {CURRENT_USER.role}
              </span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <span className="block text-sm font-medium text-foreground">
                {CURRENT_USER.name}
              </span>
              <span className="block text-xs text-muted-foreground">
                {CURRENT_USER.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/settings" />}>
              <UserRoundIcon />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/settings" />}>
              <SettingsIcon />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" render={<Link href="/login" />}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
