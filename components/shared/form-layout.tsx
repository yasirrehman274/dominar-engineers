"use client"

import type { ReactNode } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "cn"

/** Card wrapper that gives every form page the same spacing rhythm. */
export function FormCard({
  title,
  description,
  children,
  footer,
  className,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <Card className={cn("gap-0", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <Separator />
      <CardContent className="py-6">{children}</CardContent>
      {footer ? (
        <>
          <Separator />
          <CardFooter className="bg-muted/30 py-4">{footer}</CardFooter>
        </>
      ) : null}
    </Card>
  )
}

/** Titled group of related fields inside a form card. */
export function FormSection({
  title,
  description,
  children,
  columns = 2,
  className,
}: {
  title: string
  description?: string
  children: ReactNode
  columns?: 1 | 2 | 3
  className?: string
}) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div
        className={cn(
          "grid gap-4",
          columns === 1 && "grid-cols-1",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-2 lg:grid-cols-3"
        )}
      >
        {children}
      </div>
    </section>
  )
}