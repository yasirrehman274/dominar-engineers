"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { use } from "react"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { VisitorForm } from "@/components/visitors/visitor-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState, ContentSkeleton } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useCollection, useQuery } from "@/hooks/use-data"
import { getVisitors, getVisitorById, updateVisitor } from "@/services/visitor.service"
import { STORAGE_KEYS } from "@/lib/constants"
import type { VisitorInput } from "@/types"

export default function EditVisitorPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)

  const { data: visitor, loading, error, refresh } = useQuery(() => getVisitorById(id), {
    storageKey: STORAGE_KEYS.visitors,
    enabled: Boolean(id),
  })
  const { data: visitors } = useCollection(getVisitors, { storageKey: STORAGE_KEYS.visitors })

  async function handleSubmit(input: VisitorInput) {
    await updateVisitor(id, input)
    toast.success(`${input.name} updated.`)
    router.push(`/reception/visitors/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit visitor" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!visitor) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Visitor not found"
        description="This record may have been deleted."
        action={
          <Button nativeButton={false} render={<Link href="/reception/visitors" />}>
            Back to Visitors
          </Button>
        }
      />
    )
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href={`/reception/visitors/${id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Visitor
      </Button>
      <VisitorForm
        initial={visitor}
        existingVisitorIds={visitors
          .filter((item) => item.id !== id)
          .map((item) => item.visitorId)}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/reception/visitors/${id}`)}
      />
    </>
  )
}