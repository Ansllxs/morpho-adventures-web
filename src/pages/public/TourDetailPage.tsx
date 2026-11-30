import { useParams } from 'react-router'
import { PagePlaceholder } from '@/components/ui/PagePlaceholder'

export function TourDetailPage() {
  const { slug } = useParams()

  return (
    <PagePlaceholder
      eyebrow="Tour"
      title="Tour detail"
      description={`This page is reserved for "${slug ?? 'this tour'}". Published content will replace this placeholder, and reservations will be arranged through WhatsApp.`}
    />
  )
}
