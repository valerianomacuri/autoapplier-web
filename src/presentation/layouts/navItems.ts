import { BarChart3, Briefcase, CalendarDays, FileText, MessageSquare, ShieldCheck, TrendingUp, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  adminOnly?: boolean
  end?: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Chat', icon: MessageSquare, end: true },
  { to: '/jobs', label: 'Posiciones', icon: Briefcase },
  { to: '/applications', label: 'Aplicaciones', icon: TrendingUp },
  { to: '/interviews', label: 'Entrevistas', icon: CalendarDays },
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/documents', label: 'Documentos', icon: FileText },
  { to: '/admin/users', label: 'Admin', icon: ShieldCheck, adminOnly: true },
]
