import { VisitorDetail } from "@/components/visitors/visitor-detail"

export default async function VisitorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <VisitorDetail id={id} />
}