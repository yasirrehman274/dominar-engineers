"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDownIcon, HardHatIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { APP_BRAND, CURRENT_USER } from "@/lib/constants"
import { initialsOf } from "@/lib/format"
import { isActivePath, primaryNavigation, type NavigationEntry } from "@/lib/navigation"

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 rounded-lg px-1 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <HardHatIcon className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold tracking-tight uppercase">
              {APP_BRAND.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {APP_BRAND.subtitle}
            </span>
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Modules</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {primaryNavigation.map((entry) => (
                <SidebarMenuItem key={entry.href}>
                  <NavigationLink entry={entry} pathname={pathname} />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 rounded-lg border border-sidebar-border px-2 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:px-0">
          <Avatar size="sm">
            <AvatarFallback>{initialsOf(CURRENT_USER.name)}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-xs font-medium">{CURRENT_USER.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {CURRENT_USER.role}
            </span>
          </span>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

function NavigationLink({ entry, pathname }: { entry: NavigationEntry; pathname: string }) {
  const isActive = isActivePath(pathname, entry)

  if (!entry.items?.length) {
    return (
      <SidebarMenuButton
        isActive={isActive}
        tooltip={entry.title}
        render={<Link href={entry.href} />}
      >
        <entry.icon />
        <span>{entry.title}</span>
      </SidebarMenuButton>
    )
  }

  return (
    <Collapsible
      key={isActive ? `${entry.href}-open` : entry.href}
      defaultOpen={isActive}
    >
      <CollapsibleTrigger
        render={<SidebarMenuButton isActive={isActive} className="group" />}
      >
        <entry.icon />
        <span>{entry.title}</span>
        <ChevronDownIcon className="ml-auto transition-transform duration-200 group-data-[open]:rotate-180 group-data-[collapsible=icon]:hidden" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {entry.items.map((item) => (
            <SidebarMenuSubItem key={item.href}>
              <SidebarMenuSubButton
                isActive={isActivePath(pathname, item)}
                render={<Link href={item.href} />}
              >
                <item.icon />
                <span>{item.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}
