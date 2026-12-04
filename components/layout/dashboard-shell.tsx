"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { Topbar } from "@/components/layout/topbar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

/** Routes that render outside the application shell. */
const BARE_ROUTES = ["/login"]

function isBareRoute(pathname: string): boolean {
  return BARE_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
}

/**
 * Application shell: collapsible sidebar, sticky topbar and the page area.
 * Children stay server components and are passed through untouched.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  if (isBareRoute(pathname)) {
    return <div className="min-h-svh bg-background">{children}</div>
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Topbar />
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
