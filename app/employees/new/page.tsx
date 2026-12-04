"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { EmployeeForm } from "@/components/employees/employee-form"
import { Button } from "@/components/ui/button"
import { createEmployee } from "@/services/employee.service"
import type { EmployeeInput } from "@/types"

export default function NewEmployeePage() {
  const router = useRouter()

  async function handleSubmit(input: EmployeeInput) {
    await createEmployee(input)
    toast.success(`Employee "${input.name}" added.`)
    router.push("/employees")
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
        onSubmit={handleSubmit}
        submitLabel="Create employee"
        onCancel={() => router.push("/employees")}
      />
    </>
  )
}