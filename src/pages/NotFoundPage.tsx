import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/Display'

export default function NotFoundPage() {
  return (
    <EmptyState icon={Compass} title="Page not found" description="The address doesn't match any page in this workspace."
      action={<Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>} />
  )
}
