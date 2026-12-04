"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { DesignationForm } from "@/components/designations/designation-form"
import { Button } from "@/components/ui/button"
import { createDesignation } from "@/services/designation.service"
import type { DesignationInput } from "@/types"

export default function NewDesignationPage() {
  const router = useRouter()

  async function handleSubmit(input: DesignationInput) {
    await createDesignation(input)
    toast.success(`Designation "${input.name}" created.`)
    router.push("/designations")
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link href="/designations" />}
        className="w-fit"
      >
        <ArrowLeftIcon />
        Back to Designations
      </Button>

      <DesignationForm
        onSubmit={handleSubmit}
        submitLabel="Create designation"
        onCancel={() => router.push("/designations")}
      />
    </>
  )
}