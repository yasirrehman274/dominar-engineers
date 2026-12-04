import {
  BarChart3,
  Boxes,
  Building2,
  Car,
  ClipboardList,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Network,
  PackageCheck,
  Router,
  Settings,
  UserRound,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from "lucide-react"

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
  /** Matches nested routes as well, e.g. `/employees` matches `/employees/new`. */
  matchNested?: boolean
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

export interface NavigationEntry extends NavigationItem {
  items?: NavigationItem[]
}

export const primaryNavigation: NavigationEntry[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Employees", href: "/employees", icon: Users, matchNested: true },
  { title: "Departments", href: "/departments", icon: Building2, matchNested: true },
  { title: "Designations", href: "/designations", icon: ClipboardList },
  { title: "Assets", href: "/assets", icon: Boxes, matchNested: true },
  {
    title: "Asset Assignment",
    href: "/asset-assignments",
    icon: HardDrive,
  },
  { title: "Vehicle Management", href: "/vehicles", icon: Car, matchNested: true },
  { title: "Network", href: "/network", icon: Network, matchNested: true },
  {
    title: "Reception",
    href: "/reception",
    icon: UserRoundCheck,
    matchNested: true,
    items: [
      { title: "Overview", href: "/reception", icon: UserRoundCheck },
      { title: "Visitors", href: "/reception/visitors", icon: UserRound, matchNested: true },
      { title: "Parcels", href: "/reception/parcels", icon: PackageCheck, matchNested: true },
    ],
  },
  { title: "Reports", href: "/reports", icon: BarChart3 },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    matchNested: true,
    items: [
      { title: "General", href: "/settings", icon: Settings },
      { title: "Asset Types", href: "/settings/asset-types", icon: Boxes, matchNested: true },
      {
        title: "Network Device Types",
        href: "/settings/network-device-types",
        icon: Router,
        matchNested: true,
      },
    ],
  },
]

export const utilityNavigation: NavigationGroup = {
  label: "Session",
  items: [
    { title: "Settings", href: "/settings", icon: Settings },
    { title: "Sign out", href: "/login", icon: LogOut },
  ],
}

export interface Breadcrumb {
  title: string
  href?: string
}

/** Breadcrumb trail derived from the single navigation configuration. */
export function buildBreadcrumbs(pathname: string): Breadcrumb[] {
  const segments = pathname.split("/").filter(Boolean)
  if (segments.length === 0) {
    return []
  }

  const trail: Breadcrumb[] = []
  let current = ""

  for (const segment of segments) {
    current += `/${segment}`
    const match = findNavigationEntry(current)
    trail.push({ title: match?.title ?? humanise(segment), href: current })
  }

  return trail
}

function findNavigationEntry(pathname: string): NavigationEntry | NavigationItem | undefined {
  for (const entry of primaryNavigation) {
    if (entry.href === pathname) {
      return entry
    }
    const child = entry.items?.find((item) => item.href === pathname)
    if (child) {
      return child
    }
  }
  return undefined
}

function humanise(segment: string): string {
  return segment
    .replace(/-/g, " ")
    .replace(/^\w/, (character) => character.toUpperCase())
}

/** True when `href` should render as the active route. */
export function isActivePath(pathname: string, item: NavigationItem): boolean {
  if (pathname === item.href) {
    return true
  }
  return Boolean(item.matchNested) && pathname.startsWith(`${item.href}/`)
}
