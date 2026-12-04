"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { DepartmentForm } from "@/components/departments/department-form"
import { Button } from "@/components/ui/button"
import { createDepartment } from "@/services/department.service"
import type { DepartmentInput } from "@/types"

export default function NewDepartmentPage() {
  const router = useRouter()

  async function handleSubmit(input: DepartmentInput) {
    await createDepartment(input)
    toast.success(`Department "${input.name}" created.`)
    router.push("/departments")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/departments" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Departments
      </Button>

      <DepartmentForm
        onSubmit={handleSubmit}
        submitLabel="Create department"
        onCancel={() => router.push("/departments")}
      />
    </>
  )
}