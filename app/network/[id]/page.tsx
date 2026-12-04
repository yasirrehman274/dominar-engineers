import { NetworkDeviceDetail } from "@/components/network/network-device-detail"

export default async function NetworkDeviceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <NetworkDeviceDetail id={id} />
}