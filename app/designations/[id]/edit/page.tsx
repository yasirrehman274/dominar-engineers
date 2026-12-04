"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { DesignationForm } from "@/components/designations/designation-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import { getDesignationById, updateDesignation } from "@/services/designation.service"
import type { DesignationInput } from "@/types"

export default function EditDesignationPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const { data: designation, loading, error, refresh } = useQuery(
    () => getDesignationById(id),
    { enabled: Boolean(id) }
  )

  async function handleSubmit(input: DesignationInput) {
    await updateDesignation(id, input)
    toast.success(`Designation "${input.name}" updated.`)
    router.push(`/designations/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit designation" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!designation) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Designation not found"
        description="This record may have been deleted."
        action={
          <Link
            href="/designations"
            className="text-sm font-medium underline underline-offset-4"
          >
            Back to Designations
          </Link>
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
        render={<Link href={`/designations/${id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Designation
      </Button>
      <DesignationForm
        initial={designation}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/designations/${id}`)}
      />
    </>
  )
}