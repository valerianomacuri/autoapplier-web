import { SearchX } from 'lucide-react'
import { PagePlaceholder } from '@/presentation/components/PagePlaceholder'

export function NotFoundPage() {
  return <PagePlaceholder icon={SearchX} title="Página no encontrada." />
}
