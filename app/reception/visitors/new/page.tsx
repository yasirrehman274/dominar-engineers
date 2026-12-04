"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { VisitorForm } from "@/components/visitors/visitor-form"
import { Button } from "@/components/ui/button"
import { useCollection } from "@/hooks/use-data"
import { createVisitor, getVisitors } from "@/services/visitor.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { VisitorInput } from "@/types"

export default function NewVisitorPage() {
  const router = useRouter()
  const { data: visitors } = useCollection(getVisitors, {
    storageKey: STORAGE_KEYS.visitors,
  })

  async function handleSubmit(input: VisitorInput) {
    await createVisitor(input)
    toast.success("Visitor recorded.")
    router.push("/reception/visitors")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/reception/visitors" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Visitors
      </Button>

      <VisitorForm
        existingVisitorIds={visitors.map((visitor) => visitor.visitorId)}
        onSubmit={handleSubmit}
        submitLabel="Record visitor"
        onCancel={() => router.push("/reception/visitors")}
      />
    </>
  )
}