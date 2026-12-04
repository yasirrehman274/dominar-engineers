import { DesignationDetail } from "@/components/designations/designation-detail"

export default async function DesignationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <DesignationDetail id={id} />
}