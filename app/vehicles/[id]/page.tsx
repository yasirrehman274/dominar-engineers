import { VehicleDetail } from "@/components/vehicles/vehicle-detail"

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <VehicleDetail id={id} />
}
