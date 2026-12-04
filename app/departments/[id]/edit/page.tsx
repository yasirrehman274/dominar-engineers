"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { DepartmentForm } from "@/components/departments/department-form"
import { EmptyState } from "@/components/shared/empty-state"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import { getDepartmentById, updateDepartment } from "@/services/department.service"
import type { DepartmentInput } from "@/types"

export default function EditDepartmentPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const { data: department, loading, error, refresh } = useQuery(() => getDepartmentById(id), {
    enabled: Boolean(id),
  })

  async function handleSubmit(input: DepartmentInput) {
    await updateDepartment(id, input)
    toast.success(`Department "${input.name}" updated.`)
    router.push(`/departments/${id}`)
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit department" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!department) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Department not found"
        description="This record may have been deleted."
        action={
          <Link
            href="/departments"
            className="text-sm font-medium underline underline-offset-4"
          >
            Back to Departments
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
        render={<Link href={`/departments/${id}`} />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Department
      </Button>
      <DepartmentForm
        initial={department}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/departments/${id}`)}
      />
    </>
  )
}