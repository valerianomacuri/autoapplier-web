import type { LucideIcon } from 'lucide-react'
import { EmptyState } from '@/presentation/components/ui/EmptyState'

export function PagePlaceholder({ icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl p-4">
      <EmptyState icon={icon} title={title} />
    </div>
  )
}
