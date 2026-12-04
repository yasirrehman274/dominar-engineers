"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { EmployeeForm } from "@/components/employees/employee-form"
import { ContentSkeleton, ErrorState } from "@/components/shared/loading-states"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { useQuery } from "@/hooks/use-data"
import { getEmployeeById, updateEmployee } from "@/services/employee.service"
import type { EmployeeInput } from "@/types"

export default function EditEmployeePage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const { data: employee, loading, error, refresh } = useQuery(() => getEmployeeById(id), {
    enabled: Boolean(id),
  })

  async function handleSubmit(input: EmployeeInput) {
    await updateEmployee(id, input)
    toast.success(`Employee "${input.name}" updated.`)
    router.push("/employees")
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Edit employee" />
        <ContentSkeleton className="h-96" />
      </>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />
  }

  if (!employee) {
    return (
      <EmptyState
        icon={ArrowLeftIcon}
        title="Employee not found"
        description="This record may have been deleted."
        action={
          <Link
            href="/employees"
            className="text-sm font-medium underline underline-offset-4"
          >
            Back to Employees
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
        render={<Link href="/employees" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Employees
      </Button>
      <EmployeeForm
        initial={employee}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/employees/${id}`)}
      />
    </>
  )
}